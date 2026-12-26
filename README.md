# Final-win-kjeller

## Min Vinkjeller V2 — Château

Open [the showroom](./wine-showroom.html) locally in a browser. **D — Château**
is the selected design: burgundy, ivory and gold, with responsive Norwegian
layouts for mobile, tablet and desktop. The other three designs remain available
for comparison. The showroom uses fictional data and simulated scanning and
pairing suggestions. It does not connect to the existing app or database.

### Bottle presentation (agreed design, not implemented)

Use the original label photo on a rendered bottle. Keep the untouched photo
available for zooming. Crop and straighten the label, then wrap it around the
bottle with shading and reflections. Never regenerate the artwork or text.

Suggest a shape, glass colour and capsule based on wine type and region:
dark Bordeaux or Burgundy bottles for reds, lighter glass for whites, clear
glass with pink wine for rosé, and a heavier bottle with foil for Champagne.
Support manual overrides and different volumes, including Magnum. Prefer local
rendering. Build this into the app rather than a separate bottle prototype.

### Wine details screen (showroom prototype)

Selecting a wine opens a detail view with a generated-bottle / simulated original-label
toggle (zoom), tasting profile, drinking-window timeline, key facts, interactive rating
and stock, "Åpne en flaske" consumption logging into Smaksdagbok, and similar wines.
All state is in-memory demo data.

### Add wine flow (showroom prototype)

"Legg til" is a guided four-step flow: upload/choose a label photo (original kept
unchanged), simulated demo analysis proposing a wine type, bottle shape/glass/capsule
suggestions with manual overrides, live label-on-bottle preview, stock details, and
saving to the in-memory cellar. Saved wines open in the details view with the uploaded
label shown as the original photo.

### Sommelier and Vinstativ (showroom prototype)

The Sommelier tab is a chat with quick prompts and a local rule-based demo reply
(pairs wine food keywords with in-stock wines, suggests ready-to-drink and cheaper
options, and links to wine details). No external AI is called.

The Vinstativ tab under "Mer" shows the A-D × 1-6 rack from each wine's shelf slot.
Click a bottle to open details; "Flytt en vin" lets you select a wine and move or
swap it to another slot, updating the wine's location immediately. State is in-memory.

### Statistics dashboard (showroom prototype)

Under "Mer → Statistikk": KPI tiles (value, bottles, unique wines, average price,
average rating, bottles opened), type donut with a share bar list, **Per land** and
**Per region** breakdowns (click a row to filter the cellar, with a removable chip),
a five-year drinking-window forecast, top producers and vintage distribution.
Computed live from the in-memory demo wines.

### Tasting journal and settings (showroom prototype)

"Mer → Smaksdagbok" has a form to log a tasting (wine, date, 1-5 stars required,
food pairing, occasion, notes) and a chronological list of entries; entries link back
to the wine, and opening a bottle from wine details adds an entry automatically.

"Mer → Innstillinger" includes theme (auto/light/dark), compact wine cards,
language selector (visual only for English), notification and bottle-generation
toggles, sharing/export placeholders and "Nullstill innstillinger". Settings are
saved in localStorage.

## V2 app — React + TypeScript + Vite

The Château V2 prototype is being turned into a real app in [`v2/`](./v2).
The single-file showroom stays for reference; the React app contains the same
screens split into maintainable components.

```bash
cd v2
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into v2/dist
npm run preview  # serve the production build
```

Structure:

- `src/api.ts` – HTTP client for the self-hosted API
- `src/data/wines.ts` – defaults and bottle shape data
- `src/lib/` – bottle style resolution, formatting and demo sommelier rules
- `src/store.tsx` – app state (auth, wines, favourites, journal, chat, settings, UI)
- `src/components/` – AuthScreen, Header, Bottle, Scene, WineCards, WineDetail, icons
- `src/pages/` – Home, Cellar, Add, Sommelier, More + tabs (Statistikk, Vinstativ,
  Smaksdagbok, Favoritter, Innstillinger)
- `server/` – Node.js + TypeScript API with SQLite (see below)

### Backend — self-hosted Node.js API + SQLite

The API lives in [`v2/server`](./v2/server) and uses Node.js's built-in SQLite
(`node:sqlite`), so there are no native dependencies.

- Local email + password accounts (scrypt hashing) with HttpOnly session cookies
- Per-user wines, favourites, journal entries, chat history and settings
- Configurable wine rack per user: name, height (rows 1–12) and width (columns 1–12),
  stored via `/api/rack`; resizing warns about wines placed outside the new grid
- Atomic "Åpne en flaske" endpoint: decrements stock and logs a journal entry
- `POST /api/demo/seed` fills an empty account with example wines
- Automated API tests in `v2/server/test`

Development (two terminals):

```bash
# terminal 1 – API on http://localhost:8787
cd v2/server
npm install
npm run dev

# terminal 2 – frontend on http://localhost:5173 (proxies /api to the API)
cd v2
npm install
npm run dev
```

Production-style run on one port (API serves the built frontend):

```bash
cd v2 && npm run build
cd server && npm start     # npm install first if needed; open http://localhost:8787
```

Environment variables: `PORT` (default 8787), `DB_PATH` (default
`v2/server/data/wine.db`, git-ignored), `NODE_ENV=production` adds the `Secure`
cookie flag for HTTPS. Back up the database by copying the `wine.db` file.

### Installable app (PWA)

The V2 build is a Progressive Web App generated by `vite-plugin-pwa`: web manifest,
app icons (192, 512 and maskable) and an auto-updating service worker. The app shell
is precached so it opens without network; `/api` requests are network-only and need
the server.

Install it from the browser:

- **Android / desktop Chrome or Edge:** open the app (over HTTPS or localhost), use
  the install icon in the address bar or the browser menu → *Install app* / *Legg til på Hjem-skjerm*.
- **iPhone / iPad Safari:** Share → *Legg til på Hjem-skjerm*.

Installability requires HTTPS in production (localhost is allowed for testing).
GitHub Pages can host only static files, so the API + SQLite must run on a server,
VPS or home machine; GitHub stays the source repository.

### Docker + HTTPS deployment

A complete deployment package is in [`v2/deploy/README.md`](./v2/deploy/README.md):

- `v2/Dockerfile` – multi-stage build: PWA frontend + compiled Node API in one small image
- `v2/docker-compose.yml` – `app`, `caddy` (automatic Let's Encrypt HTTPS) and
  `backup` (consistent SQLite snapshot every 24 h, 14-day retention)
- `v2/deploy/Caddyfile` – reverse proxy, security headers, no-cache for the service worker
- `v2/.env.example` – copy to `.env` and set `DOMAIN`

On any Linux VPS with Docker and ports 80/443 open:

```bash
git clone https://github.com/vidarjaeck/Final-win-kjeller.git
cd Final-win-kjeller && git checkout design/chateau-v2
cd v2 && cp .env.example .env     # set DOMAIN (DNS must point to the server)
docker compose up -d --build
```

Data lives in the `wine-data` Docker volume; backups in `wine-backups`.
Tested locally: `docker compose up -d` serves the app over HTTPS via Caddy on
`https://localhost` with a healthy app container and working backups.

Still demo: label "analysis" cycles deterministic wine types, and the sommelier
uses a local rule-based reply. Real label processing and AI come in later steps.
The SQLite schema is simple and can be ported to PostgreSQL for deployment.