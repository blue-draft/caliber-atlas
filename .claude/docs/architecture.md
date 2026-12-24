# Architecture

```
src/data/calibers/*.json   → records
src/data/schema.ts         → Zod schema and the Caliber type
src/data/index.ts          → loading and validation, exports calibers
src/geometry/profile.ts    → dimensions → profile
src/geometry/hidden.ts     → parts hidden in the case (seated bullet, primer; wad and shot in shotshells), dashed in Drawing
src/geometry/runs.ts       → splits a profile at creases so 3D edges stay sharp
src/search.ts              → search (pure function)
src/messages.ts            → all interface texts in Ukrainian and English; the `Messages` type makes a missing translation a build error
src/i18n.ts                → `useLang()` (`lang`, `t`), saved choice, browser language as default
src/labels.ts              → number format, card and comparison rows; every function takes `lang`
src/data/names-en.json     → English for weapon names and aliases written in Cyrillic (tested)
src/components/Shape.tsx   → profile → SVG outline, shared by the two below
src/components/Timeline.tsx → year axis with a silhouette and service bar per caliber
src/components/Drawing.tsx → horizontal drawing with dimensions
src/data/equivalents.ts    → inch ↔ metric caliber table; a new nominalCaliber must be added to a row (tested)
src/components/Modal.tsx   → shared modal window
src/components/EquivalentsDialog.tsx → inch ↔ metric table, opened from the top bar
src/components/CaliberDialog.tsx → full card (drawing, history, facts, sources), opened by clicking an item
src/data/weapons.json      → weapon photo credits, keyed by the exact name in `weapons`; files in src/assets/weapons
src/components/WeaponList.tsx → weapon names in the card, photo on hover, focus or tap
src/data/ukraine.json      → calibers the Ukrainian army uses now, and weapon marks (`made` / `used`), each with a source
src/components/Tryzub.tsx  → trident symbol, weapon marks and their legend
src/components/Model.tsx   → rotatable 3D model, loaded lazily when the user picks 3D
src/three/model.ts         → caliber → Three.js group, shared by the card and the intro
src/three/introScene.ts    → intro 3D scene: morph between items, trident decal
src/three/weapons.ts       → simplified weapon models for the intro: outlines traced from the photo in `weapons.json`, in photo pixels
src/three/weaponModel.ts   → those outlines → Three.js group (lofts, bevelled plates, tubes)
src/intro.ts               → intro stops; scroll position → fall, morph, opacities and year (pure functions)
src/components/Intro.tsx   → intro above the atlas: scroll loop, captions, vertical year axis
src/geometry/envelope.ts   → outline in a fixed number of points, so one item can morph into another
src/components/CompareBar.tsx → sticky panel with the calibers picked for comparison (up to 4)
src/components/CompareDialog.tsx → drawings at one scale (`span` = longest picked) and a data table
src/App.tsx                → main screen and its state
```

## Profile

`buildProfile(caliber)` returns `{ length, maxDiameter, parts }`. Each part (`case` or `bullet`) has a material and `[x, radius]` points from base to tip.

- JSON holds diameters, the profile holds radii.
- A shotshell has two `case` parts: the metal cap and the plastic tube. It has no `bullet`; use `BulletCaliber` where one is required.
- For a cartridge the bullet is clipped at the case mouth: the part hidden in the case is not drawn.
- `bulletPoints(bullet)` gives the whole bullet; `volume(points)` gives its volume for the mass check.
- Geometry does not depend on React or SVG. 3D uses the same points for `LatheGeometry`; do not add separate dimensions for it.

## Drawings

- `viewBox` is in millimetres. The scale is shared as long as every `Drawing` has the same `span` and on-screen width.
- `span` is the length of the longest item. `LEFT` and `RIGHT` margins are the same for all.
- On a phone a single drawing takes the full width, and labels, offsets and thin lines grow by `--k` / `ScaleContext`; in the comparison (`shared`) the scale stays common.
- `DrawingDefs` (arrowheads) is rendered once per page.
- Approximate dimensions get a "≈" based on the `approximate` field.
- Material colors are CSS classes named after the material in `src/styles.css`, with light and dark themes. A new material needs a class.

## 3D

- Only `Model.tsx` and `src/three/` import Three.js; load them with `lazy()` or `import()` so the main bundle stays small.
- One lathe surface per smooth run. The primer is a disc on the case base; the hollow base of Minié bullets is not modelled.
- It renders on change, not every frame, and must dispose geometry, materials and the renderer on unmount.
- Headless Chrome needs `--enable-unsafe-swiftshader` for WebGL.

## Intro

- The section is 4 screens high with a sticky stage; scrolling is native. Scroll position maps to 0…5: five stops (the first shares the title screen), then the present day.
- The year axis is vertical. Rows are evenly spaced, `ROW` (60%) of the stage apart, in `Intro.tsx` and in `.intro-tape`; ticks between them are 10 years.
- `stageAt` moves the item along the axis faster than the axis itself, so on screen it falls into the dashed outline of the next version. At the hit it must be side-on (`align` = 1) to match the outline.
- One animation loop in `Intro.tsx` drives the year, the axis and the scene, only while the intro is visible. The 3D chunk loads then too.
- SVG silhouettes show until 3D is ready or when WebGL is missing. `--mm` in CSS sets the scale for both.
- At rest the real model is shown; between stops a single surface interpolates the two envelopes, with per-vertex color, roughness and metalness.
- Weapons under the caption are drawn by code, external shape only, no internal parts. Thicknesses are approximate; the overall length has a source and a test. They are fitted to the screen, not to the common scale, sway instead of spinning, and are hidden on screens lower than 520px. `weaponAt` keeps a weapon until the middle of the fall; the last one stays. The label credits the traced photo (some are CC BY-SA).
- Around the title stands a lineup of eight atlas calibers (hidden up to 1000px wide). Right of the item three numbers follow the morph (`statAt`, hidden up to 1150px). The background grid square is 10 mm at the item's scale.
- With reduced motion it is one static screen without 3D.
- The top bar (link to the atlas, inch ↔ mm table, `LangMenu` with a flag per language) is in `App.tsx`: fixed, always dark, 56px high; `scroll-padding-top` and the observer margin in `Intro.tsx` depend on that height.
- `#atlas` skips the intro. The stage is always dark (`color-scheme: dark`).

## Timeline

- The toolbar (search, Ukraine filter, counter) is sticky under the top bar inside `main`, height `--toolbar`. `.results` is never shorter than the screen, so a short list cannot shift the page; changing a filter while scrolled down jumps to the start of the results (`App.tsx`).
- Up to 700px wide (`NARROW` in `src/media.ts`, the same limit in `styles.css`) the axis is vertical: year on the left, items one under another, epoch headings stick under the top bar. Same markup, only CSS; rows pass `--start`, `--end`, `--w`, `--h`, and `--mm` is the shared scale, reduced so that the longest item fits.
- Horizontal axis is years, from the earliest `service.from` rounded down to 50, to the current year. Search does not change the range.
- One row per caliber, grouped by epoch and ordered by `service.from`. The silhouette starts at `service.from`; the bar spans the service period and ends with an arrow when `service.to` is `null`.
- From the middle of the axis on, the label moves to the left of the silhouette. A silhouette that would cross the right edge is shifted back to fit; the bar stays exact.
- All silhouettes share `PX_PER_MM`. The bullet type is shown in parentheses after the name; there are no epoch or type filters.
- Search normalizes spelling (`×`/`x`/Cyrillic `х`, `,`/`.`, `мм`/`mm`); every word of the query must match some field.

## Link card and icon

`public/card.png` (1200×630, made from the atlas silhouettes) and the `og:` tags in `index.html` give messengers a preview; `public/favicon.svg` is the tab icon. The tags need the full site address: `pages.yml` passes it as `VITE_SITE_URL` from the Pages settings, so a renamed account or a new domain needs only a new publish run. The address is also written in `README.md`, `PLAN.md`, `CLAUDE.md` and `progress.md`.
