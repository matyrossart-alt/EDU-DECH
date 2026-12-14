// EDU DECH – přihlášení učitelů a ukládání jejich dat.
// Statické soubory aplikace obsluhuje Cloudflare (assets); sem chodí jen /auth/* a /api/*.
//
// Nastavení (wrangler.jsonc › vars):
//   GOOGLE_CLIENT_ID     – veřejné ID OAuth klienta z Google Cloud (není tajné, žádný client secret se nepoužívá)
//   ALLOWED_DOMAINS      – např. "skola1.cz,skola2.cz"; prázdné = kdokoli
// Klíč k podpisu přihlášení si Worker vytvoří sám a uloží (nebo ho lze zadat jako secret SESSION_SECRET).
import { DurableObject } from 'cloudflare:workers';

const SESSION_DAYS = 60;
const MAX_BODY = 256 * 1024;

// Data jednoho učitele: jeden Durable Object (SQLite) na účet.
export class UserData extends DurableObject {
  async fetch(req) {
    if (new URL(req.url).pathname === '/key') {
      let k = await this.ctx.storage.get('k');
      if (!k) { k = rnd(48); await this.ctx.storage.put('k', k); }
      return new Response(k);
    }
    if (req.method === 'GET') {
      const d = (await this.ctx.storage.get('d')) || null;
      return json(d || { fav: [], read: [], last: null, t: 0 });
    }
    if (req.method === 'PUT') {
      const d = await req.json();
      await this.ctx.storage.put('d', d);
      return json({ ok: true, t: d.t });
    }
    return new Response('Method not allowed', { status: 405 });
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p === '/auth/google') return googleStart(req, env, url);
      if (p === '/auth/google/callback') return googleReturnPage();
      if (p === '/auth/google/finish' && req.method === 'POST') return await googleFinish(req, env, url);
      if (p === '/auth/logout') return logout(req, url);
      if (p === '/api/me') return await me(req, env);
      if (p === '/api/data') return await data(req, env);
    } catch (e) {
      console.error(e);
      if (p.startsWith('/auth/')) return page('Přihlášení se nepovedlo', 'Něco se pokazilo. Zkuste to prosím znovu.', url);
      return json({ error: 'server' }, 500);
    }
    return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
  },
};

/* ---------- Google (OpenID Connect, bez client secretu) ---------- */
// Google vrátí podepsaný id_token v adrese (#id_token=...). Stránka /auth/google/callback ho pošle na /auth/google/finish,
// kde se ověří podpis podle veřejných klíčů Googlu, publikum (client ID), platnost a jednorázový nonce.

function googleStart(req, env, url) {
  if (!env.GOOGLE_CLIENT_ID)
    return page('Přihlášení zatím není zapnuté', 'Ve Workeru chybí nastavení GOOGLE_CLIENT_ID.', url);
  const nonce = rnd(24);
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: url.origin + '/auth/google/callback',
    response_type: 'id_token',
    scope: 'openid email profile',
    nonce,
    prompt: 'select_account',
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q,
      'Set-Cookie': cookie('ed_oauth', nonce, 600, '/auth/'),
      'Cache-Control': 'no-store',
    },
  });
}

function googleReturnPage() {
  return new Response(`<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Přihlašuji… – EDU DECH</title>
<body style="font-family:system-ui,sans-serif;background:#DCEDE8;color:#1D5C5A;display:grid;place-items:center;min-height:100vh;margin:0"><p>Přihlašuji…</p>
<form id="f" method="post" action="/auth/google/finish"><input type="hidden" name="id_token" id="t"><input type="hidden" name="error" id="e"></form>
<script>const h=new URLSearchParams(location.hash.slice(1));document.getElementById('t').value=h.get('id_token')||'';document.getElementById('e').value=h.get('error')||'';history.replaceState(null,'',location.pathname);document.getElementById('f').submit()</script></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin' } });
}

async function googleFinish(req, env, url) {
  if (!sameOrigin(req)) return page('Přihlášení se nepovedlo', 'Zkuste se prosím přihlásit znovu.', url);
  const f = await req.formData();
  const nonce = cookies(req).ed_oauth || '';
  if (f.get('error') || !f.get('id_token')) return page('Přihlášení zrušeno', 'Přihlášení přes Google bylo přerušeno.', url);
  const c = await verifyGoogle(env, String(f.get('id_token')));
  if (!c || !nonce || c.nonce !== nonce) return page('Přihlášení se nepovedlo', 'Přihlášení vypršelo nebo nesedí. Zkuste to prosím znovu.', url);
  if (!c.email || c.email_verified === false) return page('Přihlášení se nepovedlo', 'Účet nemá ověřený e-mail.', url);
  if (!domainOk(env, c.email))
    return page('Tento účet nemá přístup', `Účet ${esc(c.email)} nepatří žádné škole, která má EDU DECH povolený.`, url);
  const now = Math.floor(Date.now() / 1000);
  const user = { id: 'g:' + c.sub, n: c.name || c.email, e: c.email, p: c.picture || '', x: now + SESSION_DAYS * 86400 };
  const sess = await sign(env, user);
  const h = new Headers({ Location: '/?prihlaseni=ok', 'Cache-Control': 'no-store' });
  h.append('Set-Cookie', cookie('ed_sess', sess, SESSION_DAYS * 86400, '/'));
  h.append('Set-Cookie', cookie('ed_oauth', '', 0, '/auth/'));
  return new Response(null, { status: 303, headers: h });
}

let JWKS = null, JWKS_AT = 0;
async function verifyGoogle(env, jwt) {
  const [h64, p64, s64] = jwt.split('.');
  if (!h64 || !p64 || !s64) return null;
  const head = JSON.parse(b64dec(h64)), c = JSON.parse(b64dec(p64));
  if (head.alg !== 'RS256') return null;
  if (!JWKS || Date.now() - JWKS_AT > 3600e3 || !JWKS.keys.some(k => k.kid === head.kid)) {
    JWKS = await (await fetch(env.GOOGLE_JWKS_URL || 'https://www.googleapis.com/oauth2/v3/certs')).json();
    JWKS_AT = Date.now();
  }
  const jwk = JWKS.keys.find(k => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64bytes(s64), new TextEncoder().encode(h64 + '.' + p64));
  const now = Date.now() / 1000;
  if (!ok || c.aud !== env.GOOGLE_CLIENT_ID || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || !(c.exp > now - 60)) return null;
  return c;
}

function domainOk(env, email) {
  const list = (env.ALLOWED_DOMAINS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!list.length) return true;
  const d = email.split('@')[1].toLowerCase();
  return list.some(a => d === a || d.endsWith('.' + a));
}

function logout(req, url) {
  return new Response(null, {
    status: 302,
    headers: { Location: '/?odhlaseni=ok', 'Set-Cookie': cookie('ed_sess', '', 0, '/'), 'Cache-Control': 'no-store' },
  });
}

/* ---------- API ---------- */

async function me(req, env) {
  const u = await session(req, env);
  if (!u) return json({ user: null }, 401);
  return json({ user: { id: u.id, name: u.n, email: u.e, picture: u.p } });
}

async function data(req, env) {
  const u = await session(req, env);
  if (!u) return json({ error: 'login' }, 401);
  const stub = env.USERS.get(env.USERS.idFromName(u.id));
  if (req.method === 'GET') return stub.fetch('https://do/data');
  if (req.method === 'PUT') {
    if (!sameOrigin(req)) return json({ error: 'origin' }, 403);
    const txt = await req.text();
    if (txt.length > MAX_BODY) return json({ error: 'too large' }, 413);
    let d;
    try { d = JSON.parse(txt); } catch { return json({ error: 'json' }, 400); }
    const clean = {
      fav: Array.isArray(d.fav) ? d.fav.filter(f => f && typeof f.v === 'string' && typeof f.id === 'string').slice(0, 2000)
        .map(f => ({ v: f.v, id: f.id, t: String(f.t || '').slice(0, 300), s: String(f.s || '').slice(0, 300) })) : [],
      read: Array.isArray(d.read) ? d.read.filter(x => typeof x === 'string').slice(0, 5000) : [],
      last: d.last && typeof d.last === 'object' ? { id: String(d.last.id || ''), t: String(d.last.t || '').slice(0, 300) } : null,
      t: Date.now(),
    };
    return stub.fetch('https://do/data', { method: 'PUT', body: JSON.stringify(clean) });
  }
  return json({ error: 'method' }, 405);
}

function sameOrigin(req) {
  const o = req.headers.get('Origin');
  return !o || o === new URL(req.url).origin;
}

/* ---------- přihlášení v cookie (podepsané HMAC) ---------- */

let SKEY = null;
async function key(env) {
  if (!SKEY) SKEY = env.SESSION_SECRET || (await (await env.USERS.get(env.USERS.idFromName('__config__')).fetch('https://do/key')).text());
  const secret = SKEY;
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function sign(env, obj) {
  const body = b64enc(new TextEncoder().encode(JSON.stringify(obj)));
  const sig = await crypto.subtle.sign('HMAC', await key(env), new TextEncoder().encode(body));
  return body + '.' + b64enc(new Uint8Array(sig));
}
async function session(req, env) {
  const v = cookies(req).ed_sess;
  if (!v) return null;
  const [body, sig] = v.split('.');
  if (!body || !sig) return null;
  let ok = false;
  try { ok = await crypto.subtle.verify('HMAC', await key(env), b64bytes(sig), new TextEncoder().encode(body)); } catch { return null; }
  if (!ok) return null;
  const u = JSON.parse(b64dec(body));
  if (!u.x || u.x < Date.now() / 1000) return null;
  if (!domainOk(env, u.e)) return null;
  return u;
}

/* ---------- pomocné ---------- */

function cookie(name, val, maxAge, path) {
  return `${name}=${val}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
function cookies(req) {
  const o = {};
  (req.headers.get('Cookie') || '').split(';').forEach(s => { const i = s.indexOf('='); if (i > 0) o[s.slice(0, i).trim()] = s.slice(i + 1).trim(); });
  return o;
}
function rnd(n) { return b64enc(crypto.getRandomValues(new Uint8Array(n))); }
async function challenge(v) { return b64enc(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))); }
function b64enc(bytes) { let s = ''; bytes.forEach(b => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64bytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
function b64dec(s) { return new TextDecoder().decode(b64bytes(s)); }
function json(o, status = 200) { return new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function page(title, msg, url) {
  return new Response(`<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} – EDU DECH</title>
<body style="font-family:system-ui,sans-serif;background:#DCEDE8;color:#2B2B2B;display:grid;place-items:center;min-height:100vh;margin:0">
<main style="background:#fff;border-radius:18px;padding:32px 28px;max-width:420px;box-shadow:0 6px 24px #1d5c5a22;text-align:center">
<div style="font-weight:800;font-size:20px;margin-bottom:14px">EDU <span style="color:#C99A3B">DECH</span></div>
<h1 style="font-size:20px;color:#1D5C5A;margin:0 0 8px">${esc(title)}</h1><p style="margin:0 0 22px;line-height:1.5">${msg}</p>
<a href="/" style="display:inline-block;background:#1D5C5A;color:#fff;text-decoration:none;font-weight:700;padding:11px 20px;border-radius:999px">Zpět do aplikace</a></main></body></html>`,
    { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
