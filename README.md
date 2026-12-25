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