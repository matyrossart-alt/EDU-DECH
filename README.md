# EDU DECH

Webová a mobilní aplikace (PWA) s metodikou dechových aktivit pro učitele ZŠ. Funguje i offline.

- `index.html` – celá aplikace (struktura, data i vzhled)
- `sw.js` – offline režim; při každé změně zvyšte verzi `V`
- `manifest.webmanifest`, `icons/` – instalace jako aplikace
- `fonts/` – písmo Figtree (SIL Open Font License), uložené lokálně
- `wrangler.jsonc` – nasazení na Cloudflare Workers
- `worker/index.js` – přihlášení učitelů (Google) a ukládání jejich uložených a přečtených (Durable Object na účet). Tajné hodnoty `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, volitelně `SESSION_SECRET` a `ALLOWED_DOMAINS` se nastavují v Cloudflaru. Bez přihlášení aplikace funguje jako dřív, i offline.

Obsah témat a cvičení je zatím ukázkový a postupně se nahradí skutečným obsahem metodiky.
