// Prodejní příručka pro instruktory: přístup heslem INSTRUKTOR_HESLO, výchozí obsah z prirucka-obsah.js,
// doplňky instruktorů a úpravy autorky (ADMIN_EMAILS) v jednom Durable Objectu „__prirucka__“.
// Školy: Worker čte sdílenou Google tabulku SKOLY_TABULKA (ID tabulky, přístup „kdokoli s odkazem“) nejvýš jednou za 5 minut.
// Z tabulky bere jen kraj, název, město a instruktora; kontakty do aplikace nejdou. Zabrání školy a výsledek jednání ukládá aplikace.
import { SEKCE, STAVY } from './prirucka-obsah.js';

const DNY = 180;
const NOVE_DNY = 14;
const L = { t: 300, x: 4000, o: 120, a: 60, p: 600 };
const SYNC_MS = 5 * 60 * 1000;
const cut = (s, n) => String(s == null ? '' : s).replace(/\r/g, '').trim().slice(0, n);

async function token(env) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.INSTRUKTOR_HESLO), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('edu-dech-instruktor')));
  let b = ''; s.forEach(c => (b += String.fromCharCode(c)));
  return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// h = pomocné funkce z index.js: json, cookies, cookie, session, sameOrigin
export async function prirucka(req, env, p, h) {
  if (!env.INSTRUKTOR_HESLO) return h.json({ error: 'vypnuto' }, 404);
  const tok = await token(env);
  if (p === '/api/prirucka/vstup') {
    if (req.method !== 'POST' || !h.sameOrigin(req)) return h.json({ error: 'method' }, 405);
    const d = await req.json().catch(() => ({}));
    if (String(d.heslo || '').trim() !== env.INSTRUKTOR_HESLO.trim()) {
      await new Promise(r => setTimeout(r, 800));
      return h.json({ error: 'heslo' }, 401);
    }
    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': h.cookie('ed_instr', tok, DNY * 86400, '/') },
    });
  }
  if (h.cookies(req).ed_instr !== tok) return h.json({ error: 'heslo' }, 401);
  const u = await h.session(req, env);
  const admin = !!(u && u.e && String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(String(u.e).toLowerCase()));
  const stub = env.USERS.get(env.USERS.idFromName('__prirucka__'));
  if (p === '/api/prirucka' && req.method === 'GET') {
    let st = await (await stub.fetch('https://do/prirucka')).json();
    st = await sync(env, stub, st);
    return h.json({ sekce: slouc(st), stavy: STAVY, admin });
  }
  if (p === '/api/prirucka/zmena' && req.method === 'POST') {
    if (!h.sameOrigin(req)) return h.json({ error: 'origin' }, 403);
    const d = await req.json().catch(() => null);
    if (!d || typeof d.op !== 'string' || d.op === 'sync') return h.json({ error: 'json' }, 400);
    const r = await stub.fetch('https://do/prirucka', { method: 'POST', body: JSON.stringify({ ...d, admin }) });
    if (!r.ok) return h.json(await r.json().catch(() => ({ error: 'chyba' })), r.status);
    return h.json({ sekce: slouc(await r.json()), stavy: STAVY, admin });
  }
  return h.json({ error: 'not found' }, 404);
}

// Načte tabulku škol (CSV) a předá řádky Durable Objectu. Když se načtení nepovede, zůstane poslední známý stav.
async function sync(env, stub, st) {
  if (!env.SKOLY_TABULKA || (st.skt && Date.now() - st.skt < SYNC_MS)) return st;
  try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(env.SKOLY_TABULKA)}/export?format=csv`, { redirect: 'follow' });
    if (!r.ok) throw new Error('tabulka ' + r.status);
    const rows = radky(csv(await r.text()));
    if (!rows) throw new Error('tabulka bez hlavičky');
    const u = await stub.fetch('https://do/prirucka', { method: 'POST', body: JSON.stringify({ op: 'sync', rows }) });
    return u.ok ? await u.json() : st;
  } catch (e) { console.error(e); return st; }
}
function csv(t) {
  const out = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); out.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); out.push(row); }
  return out;
}
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function radky(t) {
  const hi = t.findIndex(r => r.some(c => norm(c) === 'nazev skoly'));
  if (hi < 0) return null;
  const H = t[hi].map(norm), col = n => H.indexOf(n);
  const cN = col('nazev skoly'), cK = col('kraj'), cM = col('mesto'), cI = col('instruktor');
  return t.slice(hi + 1).map(r => ({ n: cut(r[cN], 200), kraj: cut(r[cK], 60), m: cut(r[cM], 80), ins: cut(r[cI], 80) }))
    .filter(r => r.n).map(r => ({ ...r, k: norm(r.n + ' ' + r.m).slice(0, 200), ins: /^[?\s-]*$/.test(r.ins) ? '' : r.ins })).slice(0, 3000);
}

// Spojí výchozí obsah s úpravami a doplňky.
function slouc(st) {
  const ted = Date.now(), cl = st.claims || {}, seen = st.seen || {};
  const skoly = (st.rows || []).map(r => {
    const c = cl[r.k] || {};
    return { k: r.k, n: r.n, m: r.m, kraj: r.kraj, tab: r.ins, ins: r.ins || c.ins || '', stav: STAVY.includes(c.stav) ? c.stav : STAVY[0], p: c.p || '', ka: c.ka || '', d: seen[r.k] || 0 };
  });
  return SEKCE.map(s => {
    if (s.typ === 'skoly') return { ...s, skoly };
    const base = s.items.filter(i => !(st.over[i.id] && st.over[i.id].del)).map(i => ({ ...i, ...(st.over[i.id] || {}), z: true }));
    const add = st.add.filter(i => i.sek === s.id).map(i => ({ ...i, nove: ted - i.d < NOVE_DNY * 86400000 }));
    return { ...s, items: [...base, ...add] };
  });
}

// Uložení v Durable Objectu (volá UserData.fetch pro cestu /prirucka). Jedna instance = změny jdou postupně.
export async function priruckaDO(storage, req) {
  const st = (await storage.get('p')) || { add: [], over: {} };
  if (req.method === 'GET') return Response.json(st);
  const d = await req.json();
  const err = (e, s = 400) => Response.json({ error: e }, { status: s });
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const sek = SEKCE.find(s => s.id === d.sek);
  if (d.op === 'pridat') {
    if (!sek) return err('sekce');
    const t = cut(d.t, L.t), x = cut(d.x, L.x);
    if (!t || !x) return err('prazdne');
    if (st.add.length >= 2000) return err('plno');
    st.add.push({ id: 'u' + id(), sek: sek.id, t, x, o: cut(d.o, L.o), a: cut(d.a, L.a), d: Date.now() });
  } else if (d.op === 'upravit' || d.op === 'smazat') {
    const i = st.add.findIndex(x => x.id === d.id);
    const zaklad = SEKCE.some(s => s.items.some(x => x.id === d.id));
    if (i < 0 && !zaklad) return err('nenalezeno', 404);
    // Doplněk smí změnit nebo smazat jeho autor (podle jména), autorka cokoli.
    if (!d.admin && (i < 0 || !d.a || st.add[i].a !== cut(d.a, L.a))) return err('admin', 403);
    if (d.op === 'smazat') { if (i >= 0) st.add.splice(i, 1); else st.over[d.id] = { del: 1 }; }
    else {
      const t = cut(d.t, L.t), x = cut(d.x, L.x);
      if (!t || !x) return err('prazdne');
      if (i >= 0) Object.assign(st.add[i], { t, x, o: cut(d.o, L.o) });
      else st.over[d.id] = { t, x, o: cut(d.o, L.o) };
    }
  } else if (d.op === 'sync') {
    if (!Array.isArray(d.rows)) return err('rows');
    st.seen = st.seen || {};
    const prvni = !Object.keys(st.seen).length;
    for (const r of d.rows) if (!(r.k in st.seen)) st.seen[r.k] = prvni ? 0 : Date.now();
    st.rows = d.rows; st.skt = Date.now();
  } else if (d.op === 'skola') {
    const r = (st.rows || []).find(x => x.k === d.k);
    if (!r) return err('nenalezeno', 404);
    st.claims = st.claims || {};
    const c = st.claims[d.k] || {}, a = cut(d.a, L.a);
    const moje = !!c.ins && c.ins === a;
    if ('beru' in d) {
      if (r.ins) return err('obsazeno', 409);
      if (d.beru) { if (c.ins && !moje && !d.admin) return err('obsazeno', 409); if (!a) return err('jmeno'); c.ins = a; if (!c.stav || c.stav === STAVY[0]) c.stav = STAVY[1]; }
      else { if (!moje && !d.admin) return err('admin', 403); c.ins = ''; c.stav = STAVY[0]; }
    }
    // Výsledek a poznámku mění ten, kdo školu má, autorka, nebo kdokoli u školy přidělené už v tabulce.
    const smi = moje || d.admin || !!r.ins || (c.ins && c.ins === a);
    if ('stav' in d) { if (!smi) return err('admin', 403); if (STAVY.includes(d.stav)) { c.stav = d.stav; c.ka = a; } }
    if ('p' in d) { if (!smi) return err('admin', 403); c.p = cut(d.p, L.p); c.ka = a; }
    c.z = Date.now();
    st.claims[d.k] = c;
  } else return err('op');
  await storage.put('p', st);
  return Response.json(st);
}
