// EDU DECH – přihlášení učitelů a ukládání jejich dat.
// Statické soubory aplikace obsluhuje Cloudflare (assets); sem chodí jen /auth/* a /api/*.
//
// Potřebné tajné hodnoty (Cloudflare › Worker edu-dech › Settings › Variables and Secrets):
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET   – OAuth klient z Google Cloud
//   SESSION_SECRET (nepovinné)               – klíč k podpisu přihlášení; bez něj se odvodí z GOOGLE_CLIENT_SECRET
//   ALLOWED_DOMAINS (nepovinné)              – např. "skola1.cz,skola2.cz"; prázdné = kdokoli
import { DurableObject } from 'cloudflare:workers';

const SESSION_DAYS = 60;
const MAX_BODY = 256 * 1024;

// Data jednoho učitele: jeden Durable Object (SQLite) na účet.
export class UserData extends DurableObject {
  async fetch(req) {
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
      if (p === '/auth/google/callback') return await googleCallback(req, env, url);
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

/* ---------- Google (OpenID Connect) ---------- */

function googleStart(req, env, url) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET)
    return page('Přihlášení zatím není zapnuté', 'Ve Workeru chybí nastavení GOOGLE_CLIENT_ID a GOOGLE_CLIENT_SECRET.', url);
  const state = rnd(24), verifier = rnd(48);
  return challenge(verifier).then(ch => {
    const q = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: url.origin + '/auth/google/callback',
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: ch,
      code_challenge_method: 'S256',
      prompt: 'select_account',
    });
    return new Response(null, {
      status: 302,
      headers: {
        Location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q,
        'Set-Cookie': cookie('ed_oauth', state + '.' + verifier, 600, '/auth/'),
        'Cache-Control': 'no-store',
      },
    });
  });
}

async function googleCallback(req, env, url) {
  const ck = cookies(req).ed_oauth || '';
  const [state, verifier] = ck.split('.');
  if (url.searchParams.get('error')) return page('Přihlášení zrušeno', 'Přihlášení přes Google bylo přerušeno.', url);
  if (!state || state !== url.searchParams.get('state'))
    return page('Přihlášení vypršelo', 'Zkuste se prosím přihlásit znovu.', url);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: url.searchParams.get('code') || '',
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: url.origin + '/auth/google/callback',
      grant_type: 'authorization_code',
      code_verifier: verifier,
    }),
  });
  const tok = await r.json();
  if (!r.ok || !tok.id_token) {
    console.error('google token', r.status, tok.error);
    return page('Přihlášení se nepovedlo', 'Google přihlášení odmítl. Zkuste to prosím znovu.', url);
  }
  // id_token přišel přímo od Googlu přes HTTPS, podpis tedy není nutné ověřovat (OIDC Core 3.1.3.7).
  const c = JSON.parse(b64dec(tok.id_token.split('.')[1]));
  const now = Date.now() / 1000;
  if (c.aud !== env.GOOGLE_CLIENT_ID || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || c.exp < now)
    return page('Přihlášení se nepovedlo', 'Odpověď od Googlu nesedí. Zkuste to prosím znovu.', url);
  if (!c.email || c.email_verified === false)
    return page('Přihlášení se nepovedlo', 'Účet nemá ověřený e-mail.', url);
  if (!domainOk(env, c.email))
    return page('Tento účet nemá přístup', `Účet ${esc(c.email)} nepatří žádné škole, která má EDU DECH povolený.`, url);
  const user = { id: 'g:' + c.sub, n: c.name || c.email, e: c.email, p: c.picture || '', x: Math.floor(now) + SESSION_DAYS * 86400 };
  const sess = await sign(env, user);
  const h = new Headers({ Location: '/?prihlaseni=ok', 'Cache-Control': 'no-store' });
  h.append('Set-Cookie', cookie('ed_sess', sess, SESSION_DAYS * 86400, '/'));
  h.append('Set-Cookie', cookie('ed_oauth', '', 0, '/auth/'));
  return new Response(null, { status: 302, headers: h });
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

async function key(env) {
  const secret = env.SESSION_SECRET || 'edu-dech-session|' + env.GOOGLE_CLIENT_SECRET;
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function sign(env, obj) {
  const body = b64enc(new TextEncoder().encode(JSON.stringify(obj)));
  const sig = await crypto.subtle.sign('HMAC', await key(env), new TextEncoder().encode(body));
  return body + '.' + b64enc(new Uint8Array(sig));
}
async function session(req, env) {
  const v = cookies(req).ed_sess;
  if (!v || !(env.SESSION_SECRET || env.GOOGLE_CLIENT_SECRET)) return null;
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
