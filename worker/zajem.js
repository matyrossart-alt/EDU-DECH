// Prodejní stránka pro školy (/skoly/): poptávky z formuláře.
// Každá poptávka se nejdřív uloží do Durable Objectu „__zajemci__“ a teprve pak odejde e-mail přes NOTIFY_URL
// (tools/upozorneni.gs, adresy jsou v něm). Když e-mail selže, poptávka zůstává uložená a je vidět na /skoly/zajemci.
// Přehled /skoly/zajemci vidí jen přihlášené účty z ADMIN_EMAILS.

const L = { jmeno: 80, role: 60, skola: 160, mail: 120, tel: 40, zajem: 40, zprava: 1500, zdroj: 60 };
const ZAJMY = { ukazka: 'Ukázka pro vedení školy', porada: 'Ukázka na poradě učitelů', licence: 'Chci nabídku licence', vyzkum: 'Zajímá nás výzkumná škola' };
const VYPIS = 500;      // kolik posledních poptávek ukáže přehled
const DEN_IP = 5;       // poptávek z jedné adresy za den
const DEN_VSE = 200;    // poptávek celkem za den
const cut = (s, n) => String(s == null ? '' : s).replace(/[\r\u0000]/g, '').trim().slice(0, n);
const radek = (s, n) => cut(s, n).replace(/\s+/g, ' ');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const stub = env => env.USERS.get(env.USERS.idFromName('__zajemci__'));

const spravce = (env, u) => !!(u && u.e && String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(String(u.e).toLowerCase()));

// POST /api/zajem. h = pomocné funkce z index.js: json, sameOrigin
export async function zajem(req, env, ctx, h) {
  if (req.method !== 'POST') return h.json({ error: 'method' }, 405);
  if (!h.sameOrigin(req)) return h.json({ error: 'origin' }, 403);
  const t = await req.text();
  if (t.length > 8000) return h.json({ error: 'velke' }, 413);
  let d; try { d = JSON.parse(t); } catch { d = null; }
  if (!d || typeof d !== 'object') return h.json({ error: 'json' }, 400);
  if (d.web) return h.json({ ok: true }); // past na roboty: skryté pole člověk nevyplní
  const z = {
    jmeno: radek(d.jmeno, L.jmeno), role: radek(d.role, L.role), skola: radek(d.skola, L.skola), mail: radek(d.mail, L.mail),
    tel: radek(d.tel, L.tel), zajem: Object.hasOwn(ZAJMY, d.zajem) ? d.zajem : 'ukazka', zprava: cut(d.zprava, L.zprava), zdroj: radek(d.zdroj, L.zdroj),
  };
  const chybi = ['jmeno', 'skola', 'mail'].filter(k => !z[k]);
  if (!chybi.includes('mail') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(z.mail)) chybi.push('mail');
  if (chybi.length) return h.json({ error: 'pole', pole: chybi }, 400);
  const ip = await otisk(req.headers.get('CF-Connecting-IP') || '');
  const r = await stub(env).fetch('https://do/zajem', { method: 'POST', body: JSON.stringify({ z, ip }) });
  if (!r.ok) return h.json({ error: 'limit' }, r.status);
  if (!(await r.json()).stejna) ctx.waitUntil(email(env, z, new URL(req.url).origin));
  return h.json({ ok: true });
}

// Adresa počítače se neukládá, jen její otisk pro denní limit (další den se maže).
async function otisk(ip) {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(new Date().toISOString().slice(0, 10) + '|' + ip)));
  return [...b.slice(0, 8)].map(x => x.toString(16).padStart(2, '0')).join('');
}

async function email(env, z, origin) {
  if (!/^https?:\/\//.test(env.NOTIFY_URL || '')) return;
  const text = [
    `${z.jmeno}${z.role ? ' (' + z.role + ')' : ''}`, z.skola, '', 'Zájem: ' + ZAJMY[z.zajem], 'E-mail: ' + z.mail, z.tel ? 'Telefon: ' + z.tel : '',
    z.zprava ? '\nZpráva:\n' + z.zprava : '', z.zdroj ? '\nOdkud přišli: ' + z.zdroj : '', '\nVšechny poptávky: ' + origin + '/skoly/zajemci',
  ].filter((x, i) => x || i === 2).join('\n');
  try {
    const r = await fetch(env.NOTIFY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ predmet: 'EDU DECH: nová poptávka – ' + z.skola, text }), redirect: 'follow' });
    if (!r.ok) console.error('zajem e-mail', r.status);
  } catch (e) { console.error('zajem e-mail', e); }
}

// Uložení v Durable Objectu (volá UserData.fetch pro cestu /zajem).
// Každá poptávka má vlastní klíč „z:<čas>“, žádná se nepřepisuje.
export async function zajemDO(storage, req) {
  if (req.method === 'GET') return Response.json([...(await storage.list({ prefix: 'z:', reverse: true, limit: VYPIS })).values()]);
  const { z, ip } = await req.json();
  // Dvojí odeslání téhož (netrpělivé kliknutí) neukládáme podruhé.
  const [p] = (await storage.list({ prefix: 'z:', reverse: true, limit: 1 })).values();
  if (p && Date.now() - p.d < 10 * 60000 && Object.keys(z).every(k => p[k] === z[k])) return Response.json({ ok: true, stejna: true });
  const den = new Date().toISOString().slice(0, 10);
  let dnes = await storage.get('dnes');
  if (!dnes || dnes.den !== den) dnes = { den, n: 0, ip: {} };
  if (dnes.n >= DEN_VSE || (dnes.ip[ip] || 0) >= DEN_IP) return Response.json({ error: 'limit' }, { status: 429 });
  dnes.n++; dnes.ip[ip] = (dnes.ip[ip] || 0) + 1;
  const d = Date.now();
  await storage.put({ dnes, ['z:' + String(d).padStart(15, '0') + crypto.randomUUID().slice(0, 4)]: { d, ...z } });
  return Response.json({ ok: true });
}

// GET /skoly/zajemci – přehled poptávek pro správce.
export async function zajemci(req, env, h) {
  const hl = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
  const obal = x => `<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Poptávky škol – EDU DECH</title><style>
body{margin:0;background:#F5EFE4;color:#2B2B2B;font:17px/1.5 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:28px 18px 60px}h1{color:#1D5C5A;font-size:26px;margin:0 0 4px}
article{background:#fff;border-radius:14px;padding:16px 18px;margin-top:14px;overflow-wrap:anywhere}h2{font-size:19px;color:#1D5C5A;margin:0}p{margin:6px 0 0;white-space:pre-line}small{color:#5f6f6d}a{color:#1D5C5A;font-weight:600}</style></head><body><main>${x}</main></body></html>`;
  if (!spravce(env, await h.session(req, env))) return new Response(obal('<h1>Poptávky škol</h1><p>Přehled vidí jen správci. Přihlaste se v aplikaci svým účtem Google a pak tuto stránku otevřete znovu.</p><p><a href="/">Otevřít aplikaci</a></p>'), { status: 401, headers: hl });
  const l = await (await stub(env).fetch('https://do/zajem')).json();
  const kdy = d => new Date(d).toLocaleString('cs-CZ', { timeZone: 'Europe/Prague', day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return new Response(obal(`<h1>Poptávky škol</h1><small>${l.length >= VYPIS ? 'Posledních ' + VYPIS : 'Celkem ' + l.length}, nejnovější nahoře</small>` + (l.map(z => `<article><small>${kdy(z.d)} · ${esc(ZAJMY[z.zajem])}${z.zdroj ? ' · ' + esc(z.zdroj) : ''}</small><h2>${esc(z.skola)}</h2>
<p>${esc(z.jmeno)}${z.role ? ', ' + esc(z.role) : ''}</p><p><a href="mailto:${esc(encodeURIComponent(z.mail).replace('%40', '@'))}">${esc(z.mail)}</a>${z.tel ? ` · <a href="tel:${esc(z.tel.replace(/[^+0-9]/g, ''))}">${esc(z.tel)}</a>` : ''}</p>${z.zprava ? `<p>${esc(z.zprava)}</p>` : ''}</article>`).join('') || '<p>Zatím žádná poptávka.</p>')), { headers: hl });
}
