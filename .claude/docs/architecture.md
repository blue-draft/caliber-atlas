# Architecture

```
src/data/calibers/*.json   → records
src/data/schema.ts         → Zod schema and the Caliber type
src/data/index.ts          → loading and validation, exports calibers
src/geometry/profile.ts    → dimensions → profile
src/geometry/hidden.ts     → parts hidden in the case (seated bullet, primer), dashed in Drawing
src/search.ts              → search (pure function)
src/labels.ts              → Ukrainian labels, number format, rows of the caliber card
src/components/Shape.tsx   → profile → SVG outline, shared by the two below
src/components/Timeline.tsx → year axis with a silhouette and service bar per caliber
src/components/Drawing.tsx → horizontal drawing with dimensions
src/data/equivalents.ts    → inch ↔ metric caliber table; a new nominalCaliber must be added to a row (tested)
src/components/Modal.tsx   → shared modal window
src/components/EquivalentsDialog.tsx → inch ↔ metric table, opened by a toolbar button
src/components/CaliberDialog.tsx → full card (drawing, history, facts, sources), opened by clicking an item
src/data/weapons.json      → weapon photo credits, keyed by the exact name in `weapons`; files in src/assets/weapons
src/components/WeaponList.tsx → weapon names in the card, photo on hover, focus or tap
src/components/CompareBar.tsx → sticky panel with the calibers picked for comparison (up to 4)
src/components/CompareDialog.tsx → drawings at one scale (`span` = longest picked) and a data table
src/App.tsx                → main screen and its state
```

## Profile

`buildProfile(caliber)` returns `{ length, maxDiameter, parts }`. Each part (`case` or `bullet`) has a material and `[x, radius]` points from base to tip.

- JSON holds diameters, the profile holds radii.
- For a cartridge the bullet is clipped at the case mouth: the part hidden in the case is not drawn.
- `bulletPoints(bullet)` gives the whole bullet; `volume(points)` gives its volume for the mass check.
- Geometry does not depend on React or SVG. 3D (stage 5) uses the same points for `LatheGeometry`; do not add separate dimensions for it.

## Drawings

- `viewBox` is in millimetres. The scale is shared as long as every `Drawing` has the same `span` and on-screen width.
- `span` is the length of the longest item. `LEFT` and `RIGHT` margins are the same for all.
- `DrawingDefs` (arrowheads) is rendered once per page.
- Approximate dimensions get a "≈" based on the `approximate` field.
- Material colors are CSS classes named after the material in `src/styles.css`, with light and dark themes. A new material needs a class.

## Timeline

- Horizontal axis is years, from the earliest `service.from` rounded down to 50, to the current year. Search does not change the range.
- One row per caliber, grouped by epoch and ordered by `service.from`. The silhouette starts at `service.from`; the bar spans the service period and ends with an arrow when `service.to` is `null`.
- From the middle of the axis on, the label moves to the left of the silhouette. A silhouette that would cross the right edge is shifted back to fit; the bar stays exact.
- All silhouettes share `PX_PER_MM`. The bullet type is shown in parentheses after the name; there are no epoch or type filters.
- Search normalizes spelling (`×`/`x`/Cyrillic `х`, `,`/`.`, `мм`/`mm`); every word of the query must match some field.
