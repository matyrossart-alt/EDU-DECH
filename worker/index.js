// EDU DECH – přihlášení učitelů a ukládání jejich dat.
// Všechny požadavky jdou nejdřív sem (run_worker_first), kvůli zámku pro náhled; statické soubory pak vrací ASSETS.
//
// Nastavení (wrangler.jsonc › vars):
//   GOOGLE_CLIENT_ID     – veřejné ID OAuth klienta z Google Cloud
//   MICROSOFT_CLIENT_ID  – veřejné ID aplikace z Microsoft Entra (víceklientská, jen školní/pracovní účty)
//   Obě ID nejsou tajná, žádný client secret se nepoužívá. Prázdné ID = ten způsob přihlášení je vypnutý.
//   ALLOWED_DOMAINS      – např. "skola1.cz,skola2.cz"; prázdné = kdokoli
// Průvodce metodikou: viz worker/pruvodce.js (tajný ANTHROPIC_API_KEY, CLAUDE_MODEL, PRUVODCE_LIMIT).
//   INSTRUKTOR_HESLO     – heslo k prodejní příručce pro instruktory (worker/prirucka.js). Prázdné = příručka vypnutá.
//   ADMIN_EMAILS         – e-maily přihlášených účtů, které smí v příručce upravovat a mazat cokoli.
//   NAHLED_HESLO         – heslo pro náhled. Vyplněné = celý web je zamčený, otevře se až po zadání hesla.
//                          Prázdné = web je volně přístupný (ostrý provoz). Změna hesla odhlásí všechny.
// Klíč k podpisu přihlášení si Worker vytvoří sám a uloží (nebo ho lze zadat jako secret SESSION_SECRET).
import { DurableObject } from 'cloudflare:workers';
import { pruvodce, quota } from './pruvodce.js';
import { prirucka, priruckaDO } from './prirucka.js';
import { zajem, zajemDO, zajemci } from './zajem.js';

const SESSION_DAYS = 60;
const MAX_BODY = 256 * 1024;

// Data jednoho učitele: jeden Durable Object (SQLite) na účet.
export class UserData extends DurableObject {
  async fetch(req) {
    if (new URL(req.url).pathname === '/prirucka') return priruckaDO(this.ctx.storage, req);
    if (new URL(req.url).pathname === '/zajem') return zajemDO(this.ctx.storage, req);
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
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    // Aplikace pro instruktory (/instruktori/) je samostatná: má vlastní heslo, zámek demo verze se na ni nevztahuje.
    const instr = p === '/instruktori' || p.startsWith('/instruktori/') || p === '/api/prirucka' || p.startsWith('/api/prirucka/') || p.startsWith('/fonts/');
    // Přihlášení autorky Googlem z aplikace pro instruktorů (?zpet=instruktori) projde i bez hesla demo verze a vrátí se zpět.
    const zpet = p.startsWith('/auth/') && (url.searchParams.get('zpet') === 'instruktori' || ['1', '2'].includes(cookies(req).ed_back) || p === '/auth/predani');
    // Prodejní stránka pro školy je veřejná i během demo verze: jen /skoly/, její formulář a jedno ukázkové video.
    const skoly = p === '/skoly' || p.startsWith('/skoly/') || p === '/api/zajem' || /^\/video\/R2-cmelaci-dech-1-stupen\.(mp4|jpg)$/.test(p);
    if (p === '/skoly') return Response.redirect(url.origin + '/skoly/' + url.search, 301);
    if (p === '/instruktori') return Response.redirect(url.origin + '/instruktori/', 301);
    if (p === '/tisk') return await tiskVstup(req, env, url);
    // Stará adresa aplikace pro instruktory přesměruje stránky na vlastní adresu (INSTR_HOST); data (/api/prirucka) jdou dál.
    if (env.INSTR_HOST && p.startsWith('/instruktori/') && !viaInstr(req, env) && req.method === 'GET' && (req.headers.get('Accept') || '').includes('text/html'))
    {
      // Kdo už byl přihlášený na staré adrese, přenese si přihlášení (krátce platný podepsaný lístek), ať nevyplňuje nic znovu.
      const c = cookies(req);
      if (c.ed_instr || c.ed_sess) {
        const t = await sign(env, { i: c.ed_instr || '', s: c.ed_sess || '', x: Math.floor(Date.now() / 1000) + 120 });
        return new Response(null, { status: 302, headers: { Location: 'https://' + env.INSTR_HOST + '/auth/predani?t=' + encodeURIComponent(t), 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
      }
      return Response.redirect('https://' + env.INSTR_HOST + p + url.search, 302);
    }
    if (env.NAHLED_HESLO && !instr && !zpet && !skoly) {
      const g = await nahled(req, env, url);
      if (g) return g;
    }
    try {
      const m = p.match(/^\/auth\/(google|microsoft)(\/callback|\/finish)?$/);
      // Aplikace pro instruktory na vlastní adrese (INSTR_HOST, proxy worker): přihlášení proběhne na hlavní adrese a výsledek se předá zpět.
      if (m && !m[2] && viaInstr(req, env)) return Response.redirect(url.origin + '/auth/' + m[1] + '?zpet=instruktori&na=1', 302);
      if (m && !m[2]) return start(m[1], env, url, url.searchParams.get('zpet') === 'instruktori', url.searchParams.get('na') === '1' && !!env.INSTR_HOST);
      if (p === '/auth/predani') return await predani(req, env, url);
      if (m && m[2] === '/callback') return returnPage(m[1]);
      if (m && m[2] === '/finish' && req.method === 'POST') return await finish(m[1], req, env, url);
      if (p === '/auth/logout') return logout(req, url);
      if (p === '/api/me') return await me(req, env);
      if (p === '/api/tisk') return await tiskKlic(req, env);
      if (p === '/api/zajem') return await zajem(req, env, ctx, { json, sameOrigin });
      if (p === '/skoly/zajemci') return await zajemci(req, env, { session });
      if (p === '/api/data') return await data(req, env);
      if (p === '/api/pruvodce') return await guide(req, env);
      if (p === '/api/prirucka' || p.startsWith('/api/prirucka/')) return await prirucka(req, env, p, { json, cookies, cookie, session, sameOrigin });
      if (/^\/materialy\/.+\.(pdf|zip)$/i.test(p) && !(await pdfOk(req, env))) return pdfZamceno();
    } catch (e) {
      console.error(e);
      if (p.startsWith('/auth/')) return page('Přihlášení se nepovedlo', 'Něco se pokazilo. Zkuste to prosím znovu.', url);
      return json({ error: 'server' }, 500);
    }
    const res = env.ASSETS ? await env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
    if ((!env.NAHLED_HESLO && !p.startsWith('/instruktori')) || p.startsWith('/skoly/')) return res;
    const r = new Response(res.body, res);
    r.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return r;
  },
};

/* ---------- PDF jen pro přihlášené učitele, dokud běží demo verze ---------- */
// Hosté demo verze vidí pracovní listy a teorie jen jako obrázky stránek (materialy/nahled/…, tools/nahledy.py).
// Soubory PDF a ZIP jim Worker nevydá. Po zrušení NAHLED_HESLO (ostrý provoz) platí dosavadní stav: PDF pro všechny.
async function pdfOk(req, env) {
  if (!env.NAHLED_HESLO) return true;
  const u = await session(req, env);
  return !!u && !String(u.id).startsWith('demo:');
}
function pdfZamceno() {
  return new Response('V demo verzi si materiály můžete prohlédnout přímo v aplikaci. Stažení PDF je jen pro přihlášené učitele.', {
    status: 403, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

/* ---------- tisk z aplikace na ploše iPhonu ---------- */
// V aplikaci z plochy iOS nefunguje window.print(). Aplikace si proto vyžádá krátký klíč (/api/tisk, platí 10 min)
// a otevře /tisk?k=… v Safari. Safari nemá cookies aplikace, Worker mu je podle klíče nastaví a přesměruje na stránku k tisku.
async function tiskKlic(req, env) {
  if (req.method !== 'POST' || !sameOrigin(req)) return json({ error: 'method' }, 405);
  const u = await session(req, env);
  if (!u || String(u.id).startsWith('demo:')) return json({ error: 'login' }, 401);
  return json({ k: await sign(env, { t: 'tisk', u, x: Math.floor(Date.now() / 1000) + 600 }) });
}
async function tiskVstup(req, env, url) {
  const k = url.searchParams.get('k') || '', s = url.searchParams.get('s') || '';
  const [body, sig] = k.split('.');
  let d = null;
  try {
    if (body && sig && await crypto.subtle.verify('HMAC', await key(env), b64bytes(sig), new TextEncoder().encode(body))) d = JSON.parse(b64dec(body));
  } catch { d = null; }
  if (!d || d.t !== 'tisk' || !d.u || d.x < Date.now() / 1000) return page('Odkaz pro tisk vypršel', 'Vraťte se prosím do aplikace a klepněte na Tisk znovu.', url);
  const h = new Headers({ Location: '/?tisk=' + encodeURIComponent(s), 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  if (env.NAHLED_HESLO) h.append('Set-Cookie', cookie('ed_nahled', await nahledToken(env), NAHLED_DAYS * 86400, '/'));
  h.append('Set-Cookie', cookie('ed_sess', await sign(env, d.u), Math.max(60, d.u.x - Math.floor(Date.now() / 1000)), '/'));
  return new Response(null, { status: 303, headers: h });
}

/* ---------- zámek pro náhled (NAHLED_HESLO) ---------- */
// Dokud je heslo vyplněné, každá stránka i soubor vyžaduje cookie ed_nahled. Bez ní se ukáže jen přihlašovací stránka.
// Volně jsou jen písma, ikony a robots.txt, aby přihlašovací stránka vypadala jako aplikace a vyhledávače web nezaindexovaly.

const NAHLED_DAYS = 30;
async function nahledToken(env) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.NAHLED_HESLO), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64enc(new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('edu-dech-nahled'))));
}
async function nahled(req, env, url) {
  const p = url.pathname;
  if (p === '/robots.txt') return new Response('User-agent: *\nAllow: /skoly/\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
  // Manifest a ikony musí být dostupné i bez hesla: telefon si je stahuje bez cookie, a když je nedostane,
  // místo aplikace uloží na plochu jen obyčejný odkaz (záložku).
  if (/^\/(fonts|icons)\//.test(p) || /^\/(manifest\.webmanifest|apple-touch-icon(-precomposed)?\.png|favicon\.ico)$/.test(p)) return null;
  const tok = await nahledToken(env);
  if (p === '/nahled' && req.method === 'POST') {
    const f = await req.formData().catch(() => null);
    const pw = String((f && f.get('heslo')) || '').trim();
    if (pw && pw === env.NAHLED_HESLO.trim()) {
      const h = new Headers({ Location: '/', 'Cache-Control': 'no-store' });
      h.append('Set-Cookie', cookie('ed_nahled', tok, NAHLED_DAYS * 86400, '/'));
      // Host demo verze dostane vlastní účet „Demo verze“, aby měl i Průvodce a ukládání. Přihlášenému učiteli účet nepřepisujeme.
      if (!(await session(req, env))) {
        const demo = { id: 'demo:' + rnd(12), n: 'Demo verze', e: 'Demo verze', p: '', x: Math.floor(Date.now() / 1000) + NAHLED_DAYS * 86400 };
        h.append('Set-Cookie', cookie('ed_sess', await sign(env, demo), NAHLED_DAYS * 86400, '/'));
      }
      return new Response(null, { status: 303, headers: h });
    }
    await new Promise(r => setTimeout(r, 800));
    return nahledPage(true, url.origin);
  }
  if (cookies(req).ed_nahled === tok) return null;
  if (p.startsWith('/api/')) return json({ error: 'nahled' }, 401);
  // Stránku s heslem dostanou i roboti, kteří dělají náhled sdíleného odkazu (iMessage, WhatsApp, Messenger…): neposílají text/html.
  if (req.method === 'GET' && ((req.headers.get('Accept') || '').includes('text/html') || !/\.[a-z0-9]{2,5}$/i.test(p))) return nahledPage(false, url.origin);
  return new Response('Přístup jen s heslem pro náhled.', { status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}
function nahledPage(chyba, origin) {
  return new Response(`<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>EDU DECH – demo verze</title>
<link rel="icon" href="/icons/v2/favicon-48.png" sizes="48x48" type="image/png"><meta name="theme-color" content="#1D5C5A">
<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" sizes="180x180" href="/icons/v2/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="EDU DECH">
<meta property="og:site_name" content="EDU DECH"><meta property="og:title" content="EDU DECH – metodika dechových aktivit">
<meta property="og:description" content="Aplikace pro učitele základních škol. Otevřete odkaz a přidejte si ji na plochu telefonu.">
<meta property="og:url" content="${origin}/"><meta property="og:type" content="website"><meta property="og:locale" content="cs_CZ">
<meta property="og:image" content="${origin}/icons/v2/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="EDU DECH – metodika dechových aktivit pro učitele základních škol"><meta name="twitter:card" content="summary_large_image">
<style>
@font-face{font-family:Figtree;font-weight:400 800;font-display:swap;src:url(/fonts/figtree-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:FigtreeX;font-weight:700;src:url(/fonts/figtree-latin-700-normal.woff2) format('woff2')}
@font-face{font-family:FigtreeE;font-weight:400;src:url(/fonts/figtree-latin-ext-400-normal.woff2) format('woff2')}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;font:17px/1.5 Figtree,FigtreeE,system-ui,sans-serif;color:#2B2B2B;
background:#F4F9F7 radial-gradient(circle at 15% 10%,#E8F3F0 0,transparent 45%),radial-gradient(circle at 90% 95%,#FBF6EC 0,transparent 45%)}
main{width:100%;max-width:400px;background:#fff;border-radius:22px;padding:36px 30px 30px;box-shadow:0 10px 40px #1d5c5a1f;text-align:center;border-top:6px solid #2E7D78}
img{width:72px;height:72px;border-radius:18px;margin-bottom:12px}
.logo{font-family:FigtreeX,Figtree,sans-serif;font-weight:800;font-size:26px;letter-spacing:.02em;color:#1D5C5A}.logo b{color:#C99A3B}
h1{font-size:18px;font-weight:600;color:#2E7D78;margin:4px 0 6px}
p{margin:0 0 22px;color:#4a5a58}
label{display:block;text-align:left;font-weight:600;font-size:15px;margin-bottom:6px;color:#1D5C5A}
input{width:100%;font:inherit;padding:13px 15px;border:2px solid #BFE0DA;border-radius:12px;background:#F4F9F7;color:#2B2B2B}
input:focus{outline:none;border-color:#2E7D78;background:#fff}
button{margin-top:16px;width:100%;font:inherit;font-weight:700;color:#fff;background:#1D5C5A;border:0;border-radius:999px;padding:13px;cursor:pointer}
button:hover{background:#2E7D78}
.err{background:#FBF6EC;border-left:4px solid #C99A3B;color:#6b4e12;text-align:left;padding:10px 12px;border-radius:8px;margin:0 0 16px;font-size:15px}
small{display:block;margin-top:20px;color:#5f6f6d;font-size:13px}
.plocha{margin-top:22px;padding:14px 16px;border-radius:14px;background:#E8F3F0;text-align:left;font-size:15px;color:#2B2B2B}
.plocha b{color:#1D5C5A;font-weight:400;font-size:16px}.plocha p{margin:4px 0 0;color:#2B2B2B}
#inst{display:none;margin-top:10px;background:#fff;color:#1D5C5A;border:2px solid #2E7D78}#inst:hover{background:#F4F9F7}
</style></head><body><main>
<img src="/icons/v2/icon-192.png" alt="">
<div class="logo">EDU <b>DECH</b></div>
<h1>Demo verze metodiky</h1>
<p>Metodika je zatím v přípravě. Pro vstup do demo verze zadejte heslo, které jste dostali. Uvnitř máte celou metodiku i Průvodce.</p>
${chyba ? '<div class="err" role="alert">Heslo nesedí. Zkuste to prosím znovu.</div>' : ''}
<form method="post" action="/nahled"><label for="h">Heslo</label>
<input id="h" name="heslo" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Vstoupit do demo verze</button></form>
<div class="plocha" id="plocha"><b>Přidat na plochu telefonu</b>
<p id="pt">iPhone: otevřete odkaz v Safari, ťukněte na Sdílet a zvolte Přidat na plochu. Android: v Chromu menu ⋮ a Přidat na plochu (Instalovat aplikaci).</p>
<button type="button" id="inst">Nainstalovat aplikaci</button></div>
<small>Prosíme, heslo ani obsah dál nesdílejte.</small>
</main>
<script>
(function(){var u=navigator.userAgent,t=document.getElementById('pt'),b=document.getElementById('inst'),ev;
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){document.getElementById('plocha').style.display='none';return}
var app=/FBAN|FBAV|Instagram|Messenger|WhatsApp| Line|GSA/.test(u);
if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))t.textContent=app?'Odkaz je otevřený uvnitř jiné aplikace. Otevřete ho v Safari (v menu zvolte Otevřít v Safari), pak ťukněte na Sdílet a zvolte Přidat na plochu.':'Ťukněte dole na tlačítko Sdílet (čtvereček se šipkou) a zvolte Přidat na plochu.';
else if(/Android/.test(u))t.textContent=app?'Odkaz je otevřený uvnitř jiné aplikace. Otevřete ho v Chromu (menu ⋮ › Otevřít v Chromu), pak v menu ⋮ zvolte Přidat na plochu.':'V Chromu ťukněte na menu ⋮ a zvolte Přidat na plochu (nebo Instalovat aplikaci).';
addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;b.style.display='block'});
b.onclick=function(){if(ev){ev.prompt();ev=null;b.style.display='none'}};})();
</script></body></html>`, { status: chyba ? 401 : 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

/* ---------- přihlášení (OpenID Connect, id_token s nonce) ---------- */
// Poskytovatel vrátí podepsaný id_token v adrese (#id_token=...). Stránka /auth/<p>/callback ho pošle na /auth/<p>/finish,
// kde se ověří podpis podle veřejných klíčů poskytovatele, publikum (client ID), vydavatel, platnost a jednorázový nonce.

function start(pid, env, url, zpet, na) {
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
    headers: [['Location', P.auth + '?' + q], ['Set-Cookie', cookie('ed_oauth', pid + '.' + nonce, 600, '/auth/')], ['Set-Cookie', cookie('ed_back', na ? '2' : zpet ? '1' : '', zpet || na ? 600 : 0, '/auth/')], ['Cache-Control', 'no-store']],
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
  const back = cookies(req).ed_back;
  let loc = back === '1' ? '/instruktori/' : '/?prihlaseni=ok';
  if (back === '2' && env.INSTR_HOST) loc = 'https://' + env.INSTR_HOST + '/auth/predani?t=' + encodeURIComponent(await sign(env, { s: sess, x: now + 120 }));
  const h = new Headers({ Location: loc, 'Cache-Control': 'no-store' });
  h.append('Set-Cookie', cookie('ed_back', '', 0, '/auth/'));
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
  const pdf = await pdfOk(req, env);
  if (!u) return json({ user: null, providers: enabled(env), pdf }, 401);
  return json({ providers: enabled(env), pdf, user: { id: u.id, name: u.n, email: u.e, picture: u.p } });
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

// Požadavek přišel přes proxy na vlastní adrese aplikace pro instruktory?
function viaInstr(req, env) {
  return !!env.INSTR_HOST && req.headers.get('X-Instr-Host') === env.INSTR_HOST;
}
// Předání přihlášení z hlavní adresy na adresu aplikace pro instruktory (krátce platný podepsaný lístek).
async function predani(req, env, url) {
  const t = url.searchParams.get('t') || '';
  const [body, sig] = t.split('.');
  let ok = false;
  try { ok = !!body && !!sig && await crypto.subtle.verify('HMAC', await key(env), b64bytes(sig), new TextEncoder().encode(body)); } catch { ok = false; }
  const d = ok ? JSON.parse(b64dec(body)) : null;
  const h = new Headers({ Location: '/instruktori/', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  if (d && d.x > Date.now() / 1000) {
    if (d.s) h.append('Set-Cookie', cookie('ed_sess', d.s, SESSION_DAYS * 86400, '/'));
    if (d.i) h.append('Set-Cookie', cookie('ed_instr', d.i, 180 * 86400, '/'));
  }
  return new Response(null, { status: 303, headers: h });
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
  if (String(u.id).startsWith('demo:') && !env.NAHLED_HESLO) return null; // po spuštění ostrého provozu demo účty končí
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
