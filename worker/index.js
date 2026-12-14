// EDU DECH – přihlášení učitelů a ukládání jejich dat.
// Statické soubory aplikace obsluhuje Cloudflare (assets); sem chodí jen /auth/* a /api/*.
//
// Nastavení (wrangler.jsonc › vars):
//   GOOGLE_CLIENT_ID     – veřejné ID OAuth klienta z Google Cloud
//   MICROSOFT_CLIENT_ID  – veřejné ID aplikace z Microsoft Entra (víceklientská, jen školní/pracovní účty)
//   Obě ID nejsou tajná, žádný client secret se nepoužívá. Prázdné ID = ten způsob přihlášení je vypnutý.
//   ALLOWED_DOMAINS      – např. "skola1.cz,skola2.cz"; prázdné = kdokoli
// Průvodce metodikou: viz worker/pruvodce.js (tajný ANTHROPIC_API_KEY, CLAUDE_MODEL, PRUVODCE_LIMIT).
// Klíč k podpisu přihlášení si Worker vytvoří sám a uloží (nebo ho lze zadat jako secret SESSION_SECRET).
import { DurableObject } from 'cloudflare:workers';
import { pruvodce, quota } from './pruvodce.js';

const SESSION_DAYS = 60;
const MAX_BODY = 256 * 1024;

// Data jednoho učitele: jeden Durable Object (SQLite) na účet.
export class UserData extends DurableObject {
  async fetch(req) {
    if (new URL(req.url).pathname === '/quota') return json(await quota(this.ctx.storage, req));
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

// Poskytovatelé přihlášení. Oba vrací podepsaný id_token; žádný client secret se nepoužívá.
const PROVIDERS = {
  google: {
    name: 'Google', idVar: 'GOOGLE_CLIENT_ID', prefix: 'g:',
    auth: 'https://accounts.google.com/o/oauth2/v2/auth',
    jwks: env => env.GOOGLE_JWKS_URL || 'https://www.googleapis.com/oauth2/v3/certs',
    extra: { prompt: 'select_account' },
    issOk: c => ['accounts.google.com', 'https://accounts.google.com'].includes(c.iss),
    user: c => (c.email && c.email_verified !== false ? { id: c.sub, e: c.email, n: c.name, p: c.picture } : null),
  },
  // Jen školní a pracovní účty Microsoft 365 (ne osobní). Zda je EDU DECH ve škole povolený, rozhoduje správce školy.
  microsoft: {
    name: 'Microsoft', idVar: 'MICROSOFT_CLIENT_ID', prefix: 'm:',
    auth: 'https://login.microsoftonline.com/organizations/oauth2/v2.0/authorize',
    jwks: env => env.MICROSOFT_JWKS_URL || 'https://login.microsoftonline.com/common/discovery/v2.0/keys',
    extra: { prompt: 'select_account', response_mode: 'fragment' },
    issOk: c => !!c.tid && c.iss === `https://login.microsoftonline.com/${c.tid}/v2.0`,
    user: c => { const e = c.email || c.preferred_username; return e && c.oid ? { id: c.tid + ':' + c.oid, e, n: c.name } : null; },
  },
};
const enabled = env => Object.keys(PROVIDERS).filter(k => env[PROVIDERS[k].idVar]);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      const m = p.match(/^\/auth\/(google|microsoft)(\/callback|\/finish)?$/);
      if (m && !m[2]) return start(m[1], env, url);
      if (m && m[2] === '/callback') return returnPage(m[1]);
      if (m && m[2] === '/finish' && req.method === 'POST') return await finish(m[1], req, env, url);
      if (p === '/auth/logout') return logout(req, url);
      if (p === '/api/me') return await me(req, env);
      if (p === '/api/data') return await data(req, env);
      if (p === '/api/pruvodce') return await guide(req, env);
    } catch (e) {
      console.error(e);
      if (p.startsWith('/auth/')) return page('Přihlášení se nepovedlo', 'Něco se pokazilo. Zkuste to prosím znovu.', url);
      return json({ error: 'server' }, 500);
    }
    return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
  },
};

/* ---------- přihlášení (OpenID Connect, id_token s nonce) ---------- */
// Poskytovatel vrátí podepsaný id_token v adrese (#id_token=...). Stránka /auth/<p>/callback ho pošle na /auth/<p>/finish,
// kde se ověří podpis podle veřejných klíčů poskytovatele, publikum (client ID), vydavatel, platnost a jednorázový nonce.

function start(pid, env, url) {
  const P = PROVIDERS[pid], cid = env[P.idVar];
  if (!cid) return page('Přihlášení zatím není zapnuté', `Přihlášení přes ${P.name} ještě není nastavené.`, url);
  const nonce = rnd(24);
  const q = new URLSearchParams({
    client_id: cid,
    redirect_uri: url.origin + '/auth/' + pid + '/callback',
    response_type: 'id_token',
    scope: 'openid email profile',
    nonce,
    ...P.extra,
  });
  return new Response(null, {
    status: 302,
    headers: { Location: P.auth + '?' + q, 'Set-Cookie': cookie('ed_oauth', pid + '.' + nonce, 600, '/auth/'), 'Cache-Control': 'no-store' },
  });
}

function returnPage(pid) {
  return new Response(`<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Přihlašuji… – EDU DECH</title>
<body style="font-family:system-ui,sans-serif;background:#DCEDE8;color:#1D5C5A;display:grid;place-items:center;min-height:100vh;margin:0"><p>Přihlašuji…</p>
<form id="f" method="post" action="/auth/${pid}/finish"><input type="hidden" name="id_token" id="t"><input type="hidden" name="error" id="e"></form>
<script>const h=new URLSearchParams(location.hash.slice(1));document.getElementById('t').value=h.get('id_token')||'';document.getElementById('e').value=h.get('error')||'';history.replaceState(null,'',location.pathname);document.getElementById('f').submit()</script></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin' } });
}

async function finish(pid, req, env, url) {
  const P = PROVIDERS[pid];
  if (!sameOrigin(req)) return page('Přihlášení se nepovedlo', 'Zkuste se prosím přihlásit znovu.', url);
  const f = await req.formData();
  const [cp, nonce] = (cookies(req).ed_oauth || '').split('.');
  if (f.get('error') || !f.get('id_token')) return page('Přihlášení zrušeno', 'Přihlášení bylo přerušeno nebo ho škola pro EDU DECH zatím nepovolila.', url);
  const c = await verify(P, env, String(f.get('id_token')));
  if (!c || cp !== pid || !nonce || c.nonce !== nonce) return page('Přihlášení se nepovedlo', 'Přihlášení vypršelo nebo nesedí. Zkuste to prosím znovu.', url);
  const u = P.user(c);
  if (!u) return page('Přihlášení se nepovedlo', 'Účet nemá ověřený e-mail.', url);
  if (!domainOk(env, u.e))
    return page('Tento účet nemá přístup', `Účet ${esc(u.e)} nepatří žádné škole, která má EDU DECH povolený.`, url);
  const now = Math.floor(Date.now() / 1000);
  const user = { id: P.prefix + u.id, n: u.n || u.e, e: u.e, p: u.p || '', x: now + SESSION_DAYS * 86400 };
  const sess = await sign(env, user);
  const h = new Headers({ Location: '/?prihlaseni=ok', 'Cache-Control': 'no-store' });
  h.append('Set-Cookie', cookie('ed_sess', sess, SESSION_DAYS * 86400, '/'));
  h.append('Set-Cookie', cookie('ed_oauth', '', 0, '/auth/'));
  return new Response(null, { status: 303, headers: h });
}

const JWKS = {};
async function verify(P, env, jwt) {
  const [h64, p64, s64] = jwt.split('.');
  if (!h64 || !p64 || !s64) return null;
  const head = JSON.parse(b64dec(h64)), c = JSON.parse(b64dec(p64));
  if (head.alg !== 'RS256') return null;
  const u = P.jwks(env);
  let ks = JWKS[u];
  if (!ks || Date.now() - ks.at > 3600e3 || !ks.keys.some(k => k.kid === head.kid)) {
    ks = JWKS[u] = { ...(await (await fetch(u)).json()), at: Date.now() };
  }
  const jwk = ks.keys.find(k => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64bytes(s64), new TextEncoder().encode(h64 + '.' + p64));
  const now = Date.now() / 1000;
  if (!ok || c.aud !== env[P.idVar] || !P.issOk(c) || !(c.exp > now - 60)) return null;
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
  if (!u) return json({ user: null, providers: enabled(env) }, 401);
  return json({ providers: enabled(env), user: { id: u.id, name: u.n, email: u.e, picture: u.p } });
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

// Průvodce metodikou (worker/pruvodce.js): jen pro přihlášené učitele.
async function guide(req, env) {
  if (req.method === 'GET') return json({ on: !!env.ANTHROPIC_API_KEY });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (!sameOrigin(req)) return json({ error: 'origin' }, 403);
  const u = await session(req, env);
  if (!u) return json({ error: 'login' }, 401);
  return pruvodce(req, env, u);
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
