// Při každé změně aplikace zvyšte číslo verze.
const V = 'edudech-v116';
const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'content/dil-I.json',
  'content/dil-II.json',
  'content/dil-III.json',
  'content/dil-IV.json',
  'content/dil-V.json',
  'content/dil-VI.json',
  "fonts/lora-latin-400-normal.woff2",
  "fonts/lora-latin-ext-400-normal.woff2",
  "fonts/lora-latin-500-normal.woff2",
  "fonts/lora-latin-ext-500-normal.woff2",
  "fonts/lora-latin-600-normal.woff2",
  "fonts/lora-latin-ext-600-normal.woff2",
  "fonts/lora-latin-700-normal.woff2",
  "fonts/lora-latin-ext-700-normal.woff2",
  "fonts/lora-latin-400-italic.woff2",
  "fonts/lora-latin-ext-400-italic.woff2",
  "fonts/figtree-latin-400-normal.woff2",
  "fonts/figtree-latin-500-normal.woff2",
  "fonts/figtree-latin-600-normal.woff2",
  "fonts/figtree-latin-700-normal.woff2",
  "fonts/figtree-latin-800-normal.woff2",
  "fonts/figtree-latin-ext-400-normal.woff2",
  "fonts/figtree-latin-ext-500-normal.woff2",
  "fonts/figtree-latin-ext-600-normal.woff2",
  "fonts/figtree-latin-ext-700-normal.woff2",
  "fonts/figtree-latin-ext-800-normal.woff2",
  "icons/v2/apple-touch-icon.png",
  "icons/v2/favicon-48.png",
  "icons/v2/icon-192.png",
  "icons/v2/icon-512.png",
  "icons/v2/icon-maskable-512.png",
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && !k.startsWith('instruktori-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const p = new URL(r.url).pathname;
  if (p.startsWith('/instruktori')) return; // samostatná aplikace pro instruktory má vlastní sw
  if (p.startsWith('/skoly')) return; // prodejní stránka pro školy vždy ze sítě
  if (p.startsWith('/video/')) return; // videa jdou rovnou ze sítě (přehrávání po částech)
  if (p.startsWith('/api/') || p.startsWith('/auth/')) return; // přihlášení a data účtu nikdy z mezipaměti
  const fresh = r.mode === 'navigate' || p.endsWith('/') || /\.(html|webmanifest|json)$/.test(p) || p.endsWith('sw.js');
  if (fresh) {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (!res.ok) return res; const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./'))));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (!res.ok) return res; const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
  }
});
