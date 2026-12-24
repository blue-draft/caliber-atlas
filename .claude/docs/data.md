# Caliber data

One caliber = one file, `src/data/calibers/<id>.json`. Files are picked up automatically (`src/data/index.ts`) and sorted by year. `src/data/schema.ts` enforces the rules.

## Types

| `type` | Specifics |
|---|---|
| `round-ball` | Has `boreDiameter`; the bullet has no `length` or `nose` |
| `minie` | Has `boreDiameter`; elongated bullet |
| `cartridge` | Has `case` and `overallLength` |

Shotshells have the type `shotshell`: `shot` (pellet diameter, total mass) instead of `bullet`, and a `case` with a metal `cap`. `case.profile` describes the closed (folded) shell from SAAMI Z299.2. The powder, wad and primer depth in the drawing are schematic constants in `hidden.ts`, never data.

## Fields that are easy to get wrong

- `year`: when the bullet or cartridge appeared, not the weapon (Springfield 1861 has 1855).
- `service`: whole period of use, civilian included, and `where`; `to: null` means still in use. If military service ended earlier, say so in `where` (`.45 Colt`). It cannot start before `year`.
- `case.profile`: `[distance from base, diameter]` points from base to mouth. Diameter, not radius. Two points at the same distance make a step (rim, extractor groove).
- `case.primer`: primer type or `rimfire`; sizes are in `src/geometry/hidden.ts`, depth is schematic.
- `bullet.nose.shape`: `round` (ellipse), `ogive` (arc tangent to the body), `cone`.
- `bullet.nose.tipDiameter`: diameter of the blunted tip; 0 means a sharp nose.
- `bullet.grooves`: optional `{ start, length, depth }` from the base, sawtooth only: deepest at the base end, rising to full diameter toward the nose. Depth is radial. They must fit on the cylindrical part.
- `weapons`: oldest first. Calibers still in use also need modern examples of different kinds (pistol, revolver, rifle); check the chambering in the weapon's Wikipedia article.
- `approximate`: field paths such as `bullet.length`; the allowed list is in the schema.
- `name`, `description`: `{ uk, en }`, English is optional.
- `sources`: at least one; use `note` to say what was taken from the source.

## Adding a caliber

1. Case: SAAMI drawings (saami.org, Z299.x standards) or C.I.P. (bobp.cip-bobp.org). C.I.P. sheet URLs look like `/uploads/tdcc/tab-i/<name>-en.pdf` (rimless) and `tab-ii` (rimmed), `tab-iv` (pistol, some as `tabivcal-en-page<N>.pdf`; the Wikipedia article usually links the sheet); withdrawn ones may be on web.archive.org. Text extracted from the PDFs scrambles dimensions, so render the page to an image and read it visually.
2. The drawings give maximum dimensions; record those. Their bullet outline is illustrative only, so the bullet needs its own source.
3. Calculate bevels and the extractor groove slope from the angles on the drawing.
4. Modern bullet lengths: the JBM bullet length list (link in `300-winchester-magnum.json`, only on web.archive.org). Numbered C.I.P. files can hold another cartridge: read the title on the sheet. Historical bullets: look for primary sources (arsenal drawings, museums) rather than seller pages.
5. Check the mass: a test compares it with the bullet volume. If they disagree, the length is the most likely error.
6. Update the expected id list in `src/data/schema.test.ts`.

## Weapon photos

Photos are optional: a weapon without one is plain text. Only free licenses from Wikimedia Commons (500 px thumbnails, stored locally); record author, license and file page in `src/data/weapons.json`. If a free photo shows the weapon in a specific caliber, add it under the key `<name>|<caliber id>`; the plain name is the fallback. Look at every photo before adding it. Commons rate-limits requests: batch titles in one API call, download one by one and honor `retry-after`.

## Weak spots in the current data

- `9x19-parabellum`: bullet length came from a search result; the SIG page could not be opened.
- `30-06-springfield`: bullet length is from a hobby project; the nose was calculated for a 7-caliber ogive.
- `enfield-1853`: no source gives the bullet length; it and the nose were chosen to match the 530-grain mass.
- `22-short`, `44-henry`: bullet length was calculated from the mass; the narrower heel inside the case is not modelled.
- `44-henry`: dimensions come from two measured specimens, not a standard.
- `45-acp`: bullet length was calculated from the mass.
- `357-magnum`: the bullet is a modern 158-grain semi-wadcutter quoted on a forum, not the 1935 original; the shoulder in front of the nose is not modelled.
- Every text has `uk` and `en`, including source notes. A Cyrillic weapon name or alias also needs a line in `names-en.json`.
- `ukraine.json`: mark a weapon only with a source; without one leave it out. Public, general facts only: no quantities, units or locations. Police-only use is not marked.
- `12-7x108`, `14-5x114`: no C.I.P. sheet found; the case comes from drawings in Wikipedia without a cited standard. Bullet lengths are approximate, the primer size `bmg` is assumed.
- No free photo: Snipex M100, Fort-230, Fort-28, AAC Honey Badger, Glock 20, Browning Citori.
- `12-gauge`, `410-bore`: SAAMI leaves the cap height optional; ours come from a hull listing and from the SAAMI picture.
- `22-long-rifle`, `380-acp`, `9x18-makarov`, `50-ae`: bullet length was calculated from the mass.
- `7-62x51-nato`, `40-sw`: bullet length came from a search result; the shop pages could not be opened. The M80 boat tail is not modelled.
- `44-magnum`: the nose is shortened to fit the maximum cartridge length.
- `50-bmg`: bullet length comes from a news article; the boat tail (hidden in the case) was estimated from the mass.
- `7-62x39`, `5-45x39`, `5-56x45-nato`: these bullets have a boat tail (hidden in the case), but no source gives its size, so it is not modelled.
- `300-winchester-magnum`, `6-5-creedmoor`, `300-aac-blackout`: bullet length from the JBM list; nose and boat tail were chosen to match the mass.
- `4-6x30`, `38-special`, `7-62x25-tokarev`: bullet length was calculated from the mass.
- `5-7x28`: bullet length is from the Wikipedia article on the Five-seven pistol (the hollow-point SS192 has the same figure); the steel and aluminium core makes it light, so the density test has its own range.
- `9x39`: shows the SP-6, because the only length found for the SP-5 contradicts its mass; nose and boat tail are estimates.
- `32-acp`, `25-acp`, `7-92x33-kurz`: bullet length was calculated from the mass; the Kurz bullet density (steel core, 8.9) is assumed.
- `7-92x57-mauser`, `408-cheytac`: bullet length from the JBM list; nose and boat tail were chosen to match the mass.
- `303-british`, `6-5x55-swedish`: modern bullets, not the historical military ones.
- `20-gauge`: year as for `12-gauge`; the cap height comes from one hull listing. The hull is yellow (`yellow-plastic`) because SAAMI reserves that color for it.
- Vickers is not marked for Ukraine: the article confirms its use there but not the chambering.
- `10mm-auto`: uses the bullet of `40-sw`.
- `338-lapua-magnum`: bullet dimensions are an owner's measurements quoted in a search result.
- `long-rifle`: there was no standard caliber; the ball is a modern .440 for a .45 bore.
- `springfield-1861`: groove depth was scaled from the 1855 drawing because its label is illegible.
- Primers: Berdan sizes come from collector forums; `5-45x39` and `8mm-lebel` use the Boxer size listed in Wikipedia; the earliest `45-70-government` and `45-colt` cases are not covered.
- No photo yet: Winchester Model 1866, Marlin 1895 SBL, Smith & Wesson Model 1854, Henry Side Gate (no free photo on Commons), Long Land Pattern, India Pattern, Charleville Model 1717.
- `weapons`: some examples have no separate source.
