#!/usr/bin/env python3
"""Náhledy PDF pro demo verzi: každou stránku každého PDF v materialy/ převede na obrázek WebP
s jemným vodoznakem. Hosté demo verze vidí jen tyto obrázky, samotná PDF jim Worker nevydá.

Spuštění z kořene repa:  python3 tools/nahledy.py
Výstup: materialy/nahled/<cesta k PDF bez .pdf>/<strana>.webp a content/nahledy.json ({url PDF: počet stran}).
Při přidání nebo změně PDF skript spusťte znovu (hotové náhledy přeskočí, pokud je PDF starší).
"""
import json, os, subprocess, sys, tempfile, glob
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'materialy')
OUT = os.path.join(SRC, 'nahled')
WIDTH = 1100           # px, na čtení na tabletu i počítači stačí
QUALITY = 70
MARK = 'EDU DECH · demo verze'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def watermark(im):
    w, h = im.size
    font = ImageFont.truetype(FONT, int(w / 17))
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    tile = Image.new('RGBA', (int(w * 0.9), int(w * 0.12)), (0, 0, 0, 0))
    ImageDraw.Draw(tile).text((tile.width / 2, tile.height / 2), MARK, font=font, fill=(29, 92, 90, 22), anchor='mm')
    tile = tile.rotate(32, expand=True)
    for y in range(int(h * 0.04), h - tile.height // 2, int(h / 3)):
        layer.alpha_composite(tile, (int((w - tile.width) / 2), y))
    return Image.alpha_composite(im.convert('RGBA'), layer).convert('RGB')


def main():
    pdfs = sorted(p for p in glob.glob(os.path.join(SRC, '**', '*.pdf'), recursive=True) if not p.startswith(OUT))
    index, done = {}, 0
    for pdf in pdfs:
        rel = os.path.relpath(pdf, ROOT).replace(os.sep, '/')
        dst = os.path.join(OUT, os.path.relpath(pdf, SRC)[:-4])
        os.makedirs(dst, exist_ok=True)
        existing = sorted(glob.glob(os.path.join(dst, '*.webp')))
        if existing and os.path.getmtime(existing[0]) >= os.path.getmtime(pdf):
            index[rel] = len(existing)
            continue
        for f in existing:
            os.remove(f)
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(['pdftoppm', '-r', '150', '-scale-to-x', str(WIDTH), '-scale-to-y', '-1', '-png', pdf, os.path.join(tmp, 'p')], check=True)
            pages = sorted(glob.glob(os.path.join(tmp, 'p-*.png')), key=lambda s: int(s.rsplit('-', 1)[1][:-4]))
            for i, png in enumerate(pages, 1):
                watermark(Image.open(png)).save(os.path.join(dst, f'{i}.webp'), 'WEBP', quality=QUALITY, method=6)
        index[rel] = len(pages)
        done += 1
        print(f'{done:4d}  {rel}  ({len(pages)} str.)', file=sys.stderr)
    with open(os.path.join(ROOT, 'content', 'nahledy.json'), 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, separators=(',', ':'))
    print(f'Hotovo: {len(index)} PDF, {sum(index.values())} stran, nově převedeno {done}.', file=sys.stderr)


if __name__ == '__main__':
    main()
