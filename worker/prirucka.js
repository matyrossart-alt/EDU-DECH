// Prodejní příručka pro instruktory: přístup heslem INSTRUKTOR_HESLO, výchozí obsah z prirucka-obsah.js,
// doplňky instruktorů a úpravy autorky (ADMIN_EMAILS) v jednom Durable Objectu „__prirucka__“.
// Školy: Worker čte sdílenou Google tabulku SKOLY_TABULKA (ID tabulky, přístup „kdokoli s odkazem“) nejvýš jednou za 5 minut.
// Z tabulky bere kraj, název, město, instruktora a všechny další sloupce (kontakty, očekávání školy…); vidí je jen instruktoři s heslem. Zabrání školy a výsledek jednání ukládá aplikace.
import { SEKCE, STAVY, NOVINKY } from './prirucka-obsah.js';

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

// Každé přihlášení dostane vlastní id zařízení (sid), podepsané klíčem z hesla. Podle něj autorka může zablokovat konkrétního instruktora.
async function podpis(env, sid) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.INSTRUKTOR_HESLO), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('sid:' + sid)));
  let b = ''; s.forEach(c => (b += String.fromCharCode(c)));
  return sid + '.' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const novySid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
const blokovan = (st, sid) => !!sid && (st.blokP || []).some(b => (b.s || []).includes(sid));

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
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': h.cookie('ed_instr', await podpis(env, novySid()), DNY * 86400, '/') },
    });
  }
  // Platí nová cookie se sid, nebo stará společná (tu při načtení vyměníme za novou).
  const ck = String(h.cookies(req).ed_instr || '');
  let sid = '', nova = '';
  if (ck === tok) { sid = novySid(); nova = await podpis(env, sid); }
  else { const x = ck.split('.')[0]; if (!/^[0-9a-f]{24}$/.test(x) || (await podpis(env, x)) !== ck) return h.json({ error: 'heslo' }, 401); sid = x; }
  const s2 = r => { if (nova) r.headers.append('Set-Cookie', h.cookie('ed_instr', nova, DNY * 86400, '/')); return r; };
  const u = await h.session(req, env);
  const admin = !!(u && u.e && String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean).includes(String(u.e).toLowerCase()));
  const stub = env.USERS.get(env.USERS.idFromName('__prirucka__'));
  if (p === '/api/prirucka' && req.method === 'GET') {
    let st = await (await stub.fetch('https://do/prirucka')).json();
    if (!admin && blokovan(st, sid)) return h.json({ error: 'blok' }, 403);
    st = await sync(env, stub, st);
    const vapid = admin ? await (await stub.fetch('https://do/prirucka?vapid=1')).text() : '';
    return s2(h.json({ sekce: slouc(st, admin), stavy: STAVY, novinky: NOVINKY, admin, vapid, ja: ja(st, sid), push: admin ? (st.subs || []).length : 0 }));
  }
  if (p === '/api/prirucka/foto' && req.method === 'GET') {
    const id = new URL(req.url).searchParams.get('id') || '';
    if (!/^[a-z0-9]{4,24}$/.test(id)) return h.json({ error: 'id' }, 400);
    const r = await stub.fetch('https://do/prirucka?foto=' + id);
    if (!r.ok) return h.json({ error: 'not found' }, 404);
    return new Response(r.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=31536000, immutable' } });
  }
  if (p === '/api/prirucka/zmena' && req.method === 'POST') {
    if (!h.sameOrigin(req)) return h.json({ error: 'origin' }, 403);
    const d = await req.json().catch(() => null);
    if (!d || typeof d.op !== 'string' || d.op === 'sync') return h.json({ error: 'json' }, 400);
    const r = await stub.fetch('https://do/prirucka', { method: 'POST', body: JSON.stringify({ ...d, admin, sid, origin: new URL(req.url).origin, notify: env.NOTIFY_URL || '' }) });
    if (!r.ok) return h.json(await r.json().catch(() => ({ error: 'chyba' })), r.status);
    const st2 = await r.json();
    return s2(h.json({ sekce: slouc(st2, admin), stavy: STAVY, novinky: NOVINKY, admin, ja: ja(st2, sid), push: admin ? (st2.subs || []).length : 0 }));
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
const POPISKY = [
  ['vase jmeno', 'Kontaktní osoba'], ['vase role', 'Role ve škole'], ['kontaktni email', 'E-mail', 'm'], ['kontaktni telefon', 'Telefon', 't'],
  ['ktere rocniky', 'Ročníky do pilotu'], ['co od pilotniho', 'Co od projektu očekávají'], ['o jakou formu', 'Forma zapojení'],
  ['jaky je priblizny pocet', 'Počet žáků'], ['je vedeni', 'Vedení školy'], ['kolik trid', 'Počet tříd'],
  ['ma vase skola', 'Zkušenosti s dechovými technikami'], ['ve kterych oblastech', 'Kde vidí největší prostor ke zlepšení'], ['jak casto', 'Jak často dechové aktivity'],
];
function radky(t) {
  const hi = t.findIndex(r => r.some(c => norm(c) === 'nazev skoly'));
  if (hi < 0) return null;
  const H = t[hi].map(norm), col = n => H.indexOf(n);
  const cN = col('nazev skoly'), cK = col('kraj'), cM = col('mesto'), cI = col('instruktor');
  // Ostatní sloupce jdou do detailu školy pod krátkým popiskem; typ t: m = e-mail, t = telefon.
  const X = t[hi].map((h, i) => ({ i, h: String(h).replace(/\s+/g, ' ').trim(), n: H[i] }))
    .filter(c => c.h && ![cN, cK, cM, cI].includes(c.i)).map(c => {
      const f = POPISKY.find(([p]) => c.n.startsWith(p));
      return { i: c.i, l: f ? f[1] : cut(c.h, 80), t: f ? f[2] || '' : (/mail/.test(c.n) ? 'm' : /telefon/.test(c.n) ? 't' : '') };
    });
  return t.slice(hi + 1).map(r => ({ n: cut(r[cN], 200), kraj: cut(r[cK], 60), m: cut(r[cM], 80), ins: cut(r[cI], 80),
    x: X.map(c => [c.l, cut(String(r[c.i] || '').trim(), 2000), c.t]).filter(v => v[1]) }))
    .filter(r => r.n).map(r => ({ ...r, k: norm(r.n + ' ' + r.m).slice(0, 200), ins: /^[?\s-]*$/.test(r.ins) ? '' : r.ins })).slice(0, 3000);
}

// Spojí výchozí obsah s úpravami a doplňky.
const ja = (st, sid) => { const o = sid && (st.lide || []).find(x => (x.s || []).includes(sid)); return o ? o.id : ''; };
function slouc(st, admin) {
  const bl = new Set((st.blokP || []).map(b => b.id));
  const ted = Date.now(), cl = st.claims || {}, seen = st.seen || {};
  const skoly = (st.rows || []).map(r => {
    const c = cl[r.k] || {};
    return { k: r.k, n: r.n, m: r.m, kraj: r.kraj, x: r.x || [], tab: r.ins, app: c.ins || '', ins: [r.ins, c.ins].filter(Boolean).join(', '), zad: c.zad ? { a: c.zad.a, d: c.zad.d } : null, stav: STAVY.includes(c.stav) ? c.stav : STAVY[0], p: c.p || '', ka: c.ka || '', d: seen[r.k] || 0 };
  });
  return SEKCE.map(s => {
    if (s.typ === 'skoly') return { ...s, skoly };
    if (s.typ === 'lide') return { ...s, lide: (st.lide || []).filter(x => admin || !bl.has(x.id)).map(({ s: _, ...x }) => ({ ...x, b: bl.has(x.id) })).sort((a, b) => a.jm.localeCompare(b.jm, 'cs')) };
    const base = s.items.filter(i => !(st.over[i.id] && st.over[i.id].del)).map(i => ({ ...i, ...(st.over[i.id] || {}), z: true }));
    const add = st.add.filter(i => i.sek === s.id).map(i => ({ ...i, nove: ted - i.d < NOVE_DNY * 86400000 }));
    return { ...s, items: [...base, ...add] };
  });
}

// Uložení v Durable Objectu (volá UserData.fetch pro cestu /prirucka). Jedna instance = změny jdou postupně.
export async function priruckaDO(storage, req) {
  const st = (await storage.get('p')) || { add: [], over: {} };
  if (!st.seed1) {
    // Jednorázově: profil autorky podle jejího zadání (2026-12-18).
    st.lide = st.lide || [];
    let o = st.lide.find(x => String(x.mail || '').toLowerCase() === 'matyrossart@gmail.com' || /^maty\b/i.test(x.jm || ''));
    if (!o) { o = { id: Date.now().toString(36) + 'mr', d: Date.now(), jm: 'Maty Ross', tel: '', mail: 'matyrossart@gmail.com' }; st.lide.push(o); }
    Object.assign(o, { kraj: 'Severočeský a Ústecký kraj', o: 'Certifikovaná instruktorka Buteyko i Oxygen Advantage, lektorka oční jógy a malířka.', z: Date.now() });
    st.seed1 = 1;
    await storage.put('p', st);
  }
  if (req.method === 'GET') {
    if (new URL(req.url).searchParams.get('vapid')) return new Response((await vapid(storage)).pub);
    const f = new URL(req.url).searchParams.get('foto');
    if (f) {
      const b = await storage.get('f:' + f);
      return b ? new Response(b, { headers: { 'Content-Type': 'image/jpeg' } }) : new Response('', { status: 404 });
    }
    return Response.json(st);
  }
  const d = await req.json();
  const err = (e, s = 400) => Response.json({ error: e }, { status: s });
  if (!d.admin && blokovan(st, d.sid)) return err('blok', 403);
  let push = '';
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
    if ('zamluvit' in d) {
      // Instruktor si školu zamluví, autorka žádost schválí nebo zamítne.
      if (d.zamluvit) {
        if (!a) return err('jmeno');
        if (moje) return err('uz', 409);
        if (c.ins) return err('obsazena', 409);
        if (c.zad && c.zad.a !== a) return err('zadost', 409);
        if (!c.zad) push = `${a} si chce zamluvit školu ${r.n}.`;
        c.zad = { a, d: Date.now() };
      } else {
        if (!c.zad || (c.zad.a !== a && !d.admin)) return err('admin', 403);
        c.zad = null;
      }
    }
    if ('schvalit' in d) {
      if (!d.admin) return err('admin', 403);
      if (!c.zad) return err('nenalezeno', 404);
      if (d.schvalit) { c.ins = c.zad.a; if (!c.stav || c.stav === STAVY[0]) c.stav = STAVY[1]; }
      c.zad = null;
    }
    if ('prirad' in d) {
      // Autorka (nebo jiný správce) přidělí školu instruktorovi přímo, bez žádosti; prázdné jméno přidělení zruší.
      if (!d.admin) return err('admin', 403);
      c.ins = cut(d.prirad, L.a); c.zad = null;
      if (c.ins && (!c.stav || c.stav === STAVY[0])) c.stav = STAVY[1];
      if (!c.ins) c.stav = STAVY[0];
    }
    if ('beru' in d && !d.beru) { if (!moje && !d.admin) return err('admin', 403); c.ins = ''; c.stav = STAVY[0]; }
    // Výsledek a poznámku mění ten, kdo školu má, autorka, nebo kdokoli u školy přidělené už v tabulce.
    const smi = moje || d.admin || !!r.ins;
    if ('stav' in d) { if (!smi) return err('admin', 403); if (STAVY.includes(d.stav)) { c.stav = d.stav; c.ka = a; } }
    if ('p' in d) { if (!smi) return err('admin', 403); c.p = cut(d.p, L.p); c.ka = a; }
    c.z = Date.now();
    st.claims[d.k] = c;
  } else if (d.op === 'push' || d.op === 'push_off') {
    // Upozornění do mobilu autorky (Web Push bez obsahu; text si dotáhne service worker).
    if (!d.admin) return err('admin', 403);
    const ep = cut(d.sub && d.sub.endpoint, 1000);
    if (!/^https:\/\//.test(ep)) return err('sub');
    st.subs = (st.subs || []).filter(x => x.endpoint !== ep);
    if (d.op === 'push') st.subs = [...st.subs, { endpoint: ep, d: Date.now() }].slice(-10);
  } else if (d.op === 'profil' || d.op === 'profil_smazat') {
    // Profil instruktora: vlastní profil (podle jména) mění jeho majitel, autorka kterýkoli a může přidat i cizí.
    st.lide = st.lide || [];
    const a = cut(d.a, L.a);
    if (d.nov && !d.admin) return err('admin', 403);
    const mujSid = x => !!d.sid && (x.s || []).includes(d.sid);
    let i = d.nov ? -1 : d.id ? st.lide.findIndex(x => x.id === d.id) : st.lide.findIndex(mujSid);
    // Nové zařízení (třeba nová adresa aplikace): stejný telefon nebo e-mail = stejný instruktor, žádný druhý profil.
    const nt0 = v => String(v || '').replace(/[^0-9]/g, '').slice(-9), nm0 = v => String(v || '').trim().toLowerCase();
    let kontakt = false;
    if (!d.nov && !d.id && i < 0 && (nt0(d.tel) || nm0(d.mail))) { i = st.lide.findIndex(x => (nt0(d.tel) && nt0(x.tel) === nt0(d.tel)) || (nm0(d.mail) && nm0(x.mail) === nm0(d.mail))); kontakt = i >= 0; }
    if (!d.nov && !d.id && i < 0) i = st.lide.findIndex(x => x.jm === a);
    if (d.id && i < 0) return err('nenalezeno', 404);
    if (i >= 0 && !d.admin && !kontakt && st.lide[i].jm !== a && !mujSid(st.lide[i])) return err('admin', 403);
    if (d.op === 'profil_smazat') {
      if (i < 0) return err('nenalezeno', 404);
      await storage.delete('f:' + st.lide[i].id);
      st.lide.splice(i, 1);
    } else {
      const jm = d.admin ? cut(d.jm, L.a) || a : a;
      if (!jm) return err('jmeno');
      // Zablokovaný instruktor se nevrátí ani pod novým jménem se stejným telefonem nebo e-mailem.
      const nt = v => String(v || '').replace(/[^0-9]/g, '').slice(-9), nm = v => String(v || '').trim().toLowerCase();
      if (!d.admin && (st.blokP || []).some(b => (nt(d.tel) && nt(b.tel) === nt(d.tel)) || (nm(d.mail) && nm(b.mail) === nm(d.mail)))) return err('blok', 403);
      if (i < 0 && st.lide.length >= 300) return err('plno');
      const o = i >= 0 ? st.lide[i] : { id: id(), d: Date.now() };
      Object.assign(o, { jm, tel: cut(d.tel, 40), mail: cut(d.mail, 120), kraj: cut(d.kraj, 120), z: Date.now() });
      if (d.o !== undefined || !o.o) o.o = cut(d.o, 400);
      if (typeof d.foto === 'string' && d.foto) {
        const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(d.foto);
        if (!m || m[1].length > 200000) return err('foto');
        const bin = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0));
        await storage.put('f:' + o.id, bin);
        o.f = Date.now();
      } else if (d.foto === '') { await storage.delete('f:' + o.id); o.f = 0; }
      if (!d.admin || !d.nov && !d.id) { if (d.sid && !(o.s || []).includes(d.sid)) o.s = [...(o.s || []), d.sid].slice(-10); }
      if (i < 0) st.lide.push(o);
    }
  } else if (d.op === 'najit') {
    // „Kdo jsi?“: instruktor se vybere ze seznamu (pid), případně zadá telefon nebo e-mail; toto zařízení se připojí k jeho profilu.
    const k = String(d.kdo || '').trim().toLowerCase(), n = k.replace(/[^0-9]/g, '').slice(-9);
    if (!k && !d.pid) return err('prazdne');
    const o = (st.lide || []).find(x => (d.pid && x.id === d.pid) || (k.includes('@') && String(x.mail || '').trim().toLowerCase() === k) || (!k.includes('@') && n.length >= 9 && String(x.tel || '').replace(/[^0-9]/g, '').slice(-9) === n));
    if (!o) return err('nenalezeno', 404);
    if ((st.blokP || []).some(b => b.id === o.id)) return err('blok', 403);
    if (d.sid && !(o.s || []).includes(d.sid)) o.s = [...(o.s || []), d.sid].slice(-10);
  } else if (d.op === 'blok') {
    // Autorka zablokuje nebo odblokuje instruktora: jeho zařízení, telefon a e-mail už aplikaci neotevřou.
    if (!d.admin) return err('admin', 403);
    const o = (st.lide || []).find(x => x.id === d.id);
    if (!o) return err('nenalezeno', 404);
    st.blokP = (st.blokP || []).filter(b => b.id !== o.id);
    if (d.blok) st.blokP.push({ id: o.id, jm: o.jm, tel: o.tel, mail: o.mail, s: o.s || [], d: Date.now() });
  } else return err('op');
  if (push && /^https:\/\/script\.google\.com\//.test(d.notify || '')) {
    // E-mail autorce a dalším adresám: posílá ho skript Google Apps Script u tabulky škol (adresy jsou v něm).
    try { await fetch(d.notify, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ predmet: 'EDU DECH: žádost o školu', text: push + '\n\nSchválit nebo zamítnout: ' + (d.origin || '') + '/instruktori/#skoly' }), redirect: 'follow' }); }
    catch (e) { console.error(e); }
  }
  if (push && (st.subs || []).length) {
    const bad = await posli(storage, st.subs, d.origin);
    if (bad.length) st.subs = st.subs.filter(x => !bad.includes(x.endpoint));
  }
  await storage.put('p', st);
  return Response.json(st);
}

// ---------- Web Push (VAPID, RFC 8292) ----------
const b64u = a => { let b = ''; new Uint8Array(a).forEach(c => (b += String.fromCharCode(c))); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
async function vapid(storage) {
  let v = await storage.get('vapid');
  if (!v) {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    v = { priv: await crypto.subtle.exportKey('jwk', k.privateKey), pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)) };
    await storage.put('vapid', v);
  }
  return v;
}
export async function vapidJwt(v, aud, sub) {
  const enc = o => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const data = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub });
  const key = await crypto.subtle.importKey('jwk', v.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return data + '.' + b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(data)));
}
// Pošle prázdné upozornění na všechna zařízení autorky; vrátí odběry, které už neplatí.
async function posli(storage, subs, origin) {
  const v = await vapid(storage), bad = [];
  await Promise.all(subs.map(async s => {
    try {
      const t = await vapidJwt(v, new URL(s.endpoint).origin, /^https:\/\//.test(origin || '') ? origin : 'https://edu-dech.matyrossart.workers.dev');
      const r = await fetch(s.endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', Authorization: `vapid t=${t}, k=${v.pub}` } });
      if (r.status === 404 || r.status === 410) bad.push(s.endpoint);
    } catch (e) { console.error(e); }
  }));
  return bad;
}
