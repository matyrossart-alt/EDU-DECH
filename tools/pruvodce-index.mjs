// Sestaví podklady pro průvodce metodikou: rozdělí texty z content/*.json na krátké pasáže.
// Výstup: content/pruvodce/index.json (pro vyhledávání v prohlížeči) a content/pruvodce/s/<n>.json (pro server).
// Spuštění z kořene repa: node tools/pruvodce-index.mjs   (po každé změně obsahu)
import fs from 'node:fs';
const R = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const html = fs.readFileSync('index.html', 'utf8');
const C = new Function('return ' + html.slice(html.indexOf('const C={') + 8, html.indexOf('\n};', html.indexOf('const C={')) + 2))();
const D = new Function('return ' + html.slice(html.indexOf('const D=[') + 8, html.indexOf('\n];', html.indexOf('const D=[')) + 2))();
const dilOf = c => (D.find(d => d.ch.includes(c)) || {}).id || '';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
const plain = h => String(h || '').replace(/<\/(p|li|h\d|tr|div|aside|blockquote)>/g, '\n').replace(/<br\s*\/?>/g, '\n').replace(/<td[^>]*>/g, ' | ')
  .replace(/<[^>]+>/g, '').replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? (e[0] === '#' ? String.fromCharCode(+e.slice(1)) : m))
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const MAX = 1800;
function split(text) {
  const paras = text.split('\n').map(s => s.trim()).filter(Boolean), out = [];
  let cur = '';
  for (let p of paras) {
    while (p.length > MAX) { const i = p.lastIndexOf('. ', MAX) > 400 ? p.lastIndexOf('. ', MAX) + 1 : MAX; if (cur) { out.push(cur); cur = ''; } out.push(p.slice(0, i).trim()); p = p.slice(i).trim(); }
    if (cur && cur.length + p.length > MAX) { out.push(cur); cur = ''; }
    cur += (cur ? '\n' : '') + p;
  }
  if (cur) out.push(cur);
  return out;
}
const docs = [];
const add = (a, k, t, p, text) => split(text).forEach((x, i, arr) => docs.push({ a, k, t, p: arr.length > 1 ? `${p} (${i + 1}/${arr.length})` : p, x }));

// Kapitoly (díly I, II, IV, VI)
const K = { ...R('content/dil-I.json'), ...R('content/dil-II.json'), ...R('content/dil-IV.json').K, ...R('content/dil-VI.json') };
for (const [c, ch] of Object.entries(K)) {
  const name = (C[c] && C[c][0]) || ch.title || c, dil = dilOf(c);
  const where = `Díl ${dil} · ${/^\d/.test(c) ? 'Kapitola ' + c + ' ' : ''}${name}`;
  ch.sec.forEach((s, i) => add('sub', `${c}|${i}`, s.t, where, (i === 0 ? plain(ch.lead) + '\n' : '') + plain(s.h)));
}
// Díl III: skupiny, karty cvičení, registr
const III = R('content/dil-III.json');
for (const g of III.groups) add('grp', g.id, g.t || g.n, 'Díl III · Databáze cvičení · úvod ke skupině', plain(g.intro));
for (const [k, c] of Object.entries(III.cards))
  add('ex', k, `${k} ${c.n}`, `Díl III · Karta cvičení ${k}`,
    [`${k} ${c.n}. ${c.sub || ''}`, `Věk: ${c.age}. Zaměření: ${c.focus}. ${c.ov ? 'Jen pod odborným vedením.' : 'Bez odborného vedení.'}`,
     (c.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n'), plain(c.h)].join('\n'));
// Díl V: oblasti a metodické karty
const V = R('content/dil-V.json');
for (const [n, a] of Object.entries(V.areas)) add('aintro', n, `Úvod: ${n}`, `Díl V · ${n}`, plain(a.intro));
for (const [k, m] of Object.entries(V.cards))
  add('mk', k, `${m.c || k} ${m.n}`, `Díl V · Metodická karta ${m.c || k} · ${m.area}`,
    [`${m.c || k} ${m.n}. Oblast: ${m.area}. Ročníky: ${(m.r || []).join(', ')}. Délka: ${m.min || ''}. Náročnost: ${m.lvl || ''}.`, m.topic || '', plain(m.h)].join('\n'));

docs.forEach((d, i) => (d.i = i));

// Obsah metodiky pro průvodce (posílá se Claude spolu s každou otázkou, aby věděl, kde co je)
const toc = [];
for (const d of D) {
  toc.push(`DÍL ${d.id}: ${d.n} (${d.f})`);
  if (d.id === 'III') { for (const g of III.groups) toc.push(`  Skupina ${g.id} ${g.n}: ` + Object.entries(III.cards).filter(([, c]) => c.g === g.id).map(([k, c]) => `${k} ${c.n} (${c.age})`).join('; ')); continue; }
  if (d.id === 'V') { for (const [n, a] of Object.entries(V.areas)) toc.push(`  Oblast ${n}: ` + a.cards.map(k => `${(V.cards[k] || {}).c || k} ${(V.cards[k] || {}).n || ''}`).join('; ')); continue; }
  for (const c of d.ch) { const ch = K[c]; if (!ch) continue; const name = (C[c] && C[c][0]) || ch.title || c;
    toc.push(`  ${/^\d/.test(c) ? 'Kapitola ' + c : c} ${name}` + (/^P\d/.test(c) ? '' : ': ' + ch.sec.map(s => s.t).join('; '))); }
}
const SH = 25;
fs.rmSync('content/pruvodce', { recursive: true, force: true });
fs.mkdirSync('content/pruvodce/s', { recursive: true });
fs.writeFileSync('content/pruvodce/index.json', JSON.stringify({ v: Date.now(), sh: SH, d: docs.map(({ a, k, t, p, x }) => ({ a, k, t, p, x })) }));
fs.writeFileSync('content/pruvodce/obsah.txt', toc.join('\n'));
for (let s = 0; s * SH < docs.length; s++)
  fs.writeFileSync(`content/pruvodce/s/${s}.json`, JSON.stringify(docs.slice(s * SH, s * SH + SH).map(({ a, k, t, p, x }) => ({ a, k, t, p, x }))));
console.log(docs.length, 'pasáží,', Math.ceil(docs.length / SH), 'souborů, celkem', docs.reduce((n, d) => n + d.x.length, 0), 'znaků');
