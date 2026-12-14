# EDU DECH

Webová a mobilní aplikace (PWA) s metodikou dechových aktivit pro učitele ZŠ. Funguje i offline.

- `index.html` – celá aplikace (struktura, data i vzhled)
- `sw.js` – offline režim; při každé změně zvyšte verzi `V`
- `manifest.webmanifest`, `icons/` – instalace jako aplikace
- `fonts/` – písmo Figtree (SIL Open Font License), uložené lokálně
- `wrangler.jsonc` – nasazení na Cloudflare Workers
- `worker/index.js` – přihlášení učitelů školním účtem (Microsoft 365 nebo Google) a ukládání jejich uložených a přečtených (Durable Object na účet). Učitele i povolení aplikace spravuje škola ve svém systému. Stačí veřejná ID `GOOGLE_CLIENT_ID` a `MICROSOFT_CLIENT_ID` ve `wrangler.jsonc` (vars), žádný secret; prázdné ID = tlačítko se neukáže. Bez přihlášení aplikace funguje jako dřív, i offline.

Obsah témat a cvičení je zatím ukázkový a postupně se nahradí skutečným obsahem metodiky.
