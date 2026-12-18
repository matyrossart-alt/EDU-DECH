// Proxy worker „edu-dech-instruktori“: vlastní adresa aplikace pro instruktory.
// iPhone si ikonu na plochu pamatuje podle adresy webu, a tak na edu-dech.matyrossart.workers.dev
// dával aplikaci pro instruktory ikonu aplikace pro školy. Tady má aplikace vlastní adresu,
// obsah i data ale dál obsluhuje hlavní worker (stejná příručka, školy, profily).
// Nasazení: Cloudflare › Workers › edu-dech-instruktori › Upravit kód › vložit tento soubor;
// v Nastavení › Vazby přidat vazbu na službu (Service binding) s názvem HLAVNI na worker edu-dech.
const HLAVNI = 'https://edu-dech.matyrossart.workers.dev';
// iPhone si může ikonu brát z kořene webu: tady vždy dostane ikonu aplikace pro instruktory.
const IKONA = ['/apple-touch-icon.png', '/apple-touch-icon-precomposed.png', '/apple-touch-icon-180x180.png', '/favicon.ico'];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/' || url.pathname === '/index.html') return Response.redirect(url.origin + '/instruktori/', 302);
    const cesta = IKONA.includes(url.pathname) ? '/instruktori/icons/v2/apple-touch-icon.png' : url.pathname;
    const h = new Headers(req.headers);
    h.set('X-Instr-Host', url.host);
    if (h.get('Origin') === url.origin) h.set('Origin', HLAVNI);
    h.delete('Host');
    const r = new Request(HLAVNI + cesta + url.search, {
      method: req.method, headers: h, body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body, redirect: 'manual',
    });
    const res = await (env.HLAVNI ? env.HLAVNI.fetch(r) : fetch(r));
    const out = new Response(res.body, res);
    const loc = res.headers.get('Location');
    // Přihlášení Googlem běží na hlavní adrese (/auth/…), tam přesměrování necháme.
    if (loc && loc.startsWith(HLAVNI) && !loc.startsWith(HLAVNI + '/auth/')) out.headers.set('Location', url.origin + loc.slice(HLAVNI.length));
    return out;
  },
};
