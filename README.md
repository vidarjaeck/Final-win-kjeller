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

- `src/data/wines.ts` – demo wines, defaults and bottle shape data
- `src/lib/` – bottle style resolution, formatting and demo sommelier rules
- `src/store.tsx` – app state (wines, favourites, journal, chat, settings, UI)
- `src/components/` – Header, Bottle, Scene, WineCards, WineDetail, icons
- `src/pages/` – Home, Cellar, Add, Sommelier, More + tabs (Statistik, Vinstativ,
  Smaksdagbok, Favoritter, Innstillinger)

Still demo data (in-memory wines and journal, localStorage for settings);
database, auth and real AI/label processing come in the next steps.