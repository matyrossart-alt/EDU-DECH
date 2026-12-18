// Samostatná aplikace pro instruktory (rozsah /instruktori/). Při změně zvyšte číslo verze.
const V = 'instruktori-v6';
const PRECACHE = [
  '/instruktori/',
  '/instruktori/manifest.webmanifest',
  '/instruktori/icons/icon-192.png',
  '/instruktori/icons/favicon-48.png',
  '/fonts/lora-latin-700-normal.woff2', '/fonts/lora-latin-ext-700-normal.woff2',
  '/fonts/lora-latin-400-normal.woff2', '/fonts/lora-latin-ext-400-normal.woff2',
  '/fonts/figtree-latin-500-normal.woff2', '/fonts/figtree-latin-ext-500-normal.woff2',
  '/fonts/figtree-latin-600-normal.woff2', '/fonts/figtree-latin-ext-600-normal.woff2',
  '/fonts/figtree-latin-700-normal.woff2', '/fonts/figtree-latin-ext-700-normal.woff2',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })))).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('instruktori-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const p = new URL(r.url).pathname;
  if (p.startsWith('/api/')) return; // data příručky vždy ze sítě (offline je drží aplikace sama)
  const fresh = r.mode === 'navigate' || p.endsWith('/') || /\.(html|webmanifest)$/.test(p);
  if (fresh) {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (!res.ok) return res; const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('/instruktori/'))));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (!res.ok) return res; const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
  }
});
