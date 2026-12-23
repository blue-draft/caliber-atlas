# Architecture

```
src/data/calibers/*.json   → records
src/data/schema.ts         → Zod schema and the Caliber type
src/data/index.ts          → loading and validation, exports calibers
src/geometry/profile.ts    → dimensions → profile
src/components/Drawing.tsx → profile → SVG (Drawing, Ruler, DrawingDefs)
src/App.tsx                → temporary page until stage 3
```

## Profile

`buildProfile(caliber)` returns `{ length, maxDiameter, parts }`. Each part (`case` or `bullet`) has a material and `[x, radius]` points from base to tip.

- JSON holds diameters, the profile holds radii.
- For a cartridge the bullet is clipped at the case mouth: the part hidden in the case is not drawn.
- `bulletPoints(bullet)` gives the whole bullet; `volume(points)` gives its volume for the mass check.
- Geometry does not depend on React or SVG. 3D (stage 5) uses the same points for `LatheGeometry`; do not add separate dimensions for it.

## Drawings

- `viewBox` is in millimetres. The scale is shared as long as every `Drawing` and `Ruler` has the same `span` and on-screen width.
- `span` is the length of the longest item. `LEFT` and `RIGHT` margins are the same for all.
- `DrawingDefs` (arrowheads) is rendered once per page.
- Approximate dimensions get a "≈" based on the `approximate` field.
- Material colors are CSS classes named after the material in `src/styles.css`, with light and dark themes. A new material needs a class.
