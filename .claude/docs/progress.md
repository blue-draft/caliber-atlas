# Where we stopped

Last updated: 2026-12-24. Rewrite this file at the end of each work session; keep it short.

## Done

- Stages 1–3: data schema, geometry, SVG drawings, year timeline with search, 31 calibers.
- The "Дюйми ↔ мм" button opens a table of inch calibers and their metric counterparts.
- Clicking a caliber opens a full card: drawing, service years, description, mass, materials, weapons, approximate values and sources.
- Stage 4: a card has an "add to comparison" button; 2–4 picked calibers open in a dialog with drawings at one scale and a table.
- Hovering a weapon name in the card shows its photo.
- Stage 5: the card switches between the drawing and a rotatable 3D model.

## Next: stage 6

Shotshells (12 gauge, .410) are done. Ukraine marks are done (trident on the case and on Ukrainian weapons, blue-yellow strip for foreign ones in service). English interface is done (switch in the header).

Order from here:

1. **Intro (landing) above the timeline**, "Three centuries in one scroll". The full description is in `PLAN.md`. The user asked to write it down; coding has not started. Reuse `buildProfile`, `Shape` and the lazy `Model.tsx` (its `buildModel` is not exported yet); keep Three.js out of the main bundle.
2. Mobile version: timeline, card, weapon photos on touch, 3D. Never checked on a phone.
3. More calibers (goal 50+).
4. Hosting, last (user's decision; GitHub Pages was suggested).

Overlaying outlines in the comparison was offered as an optional extra.

## Decisions made by the user

- The main screen is a real year axis, not rows of buttons. No epoch or type filters; the type is shown in parentheses.
- The drawing opens in a modal dialog.
- The card drawing shows the primer, powder space and seated bullet as a dashed schematic.
- The timeline shows the whole period of use, civilian included, not only military service.
- A weapon photo should show the version in that card's caliber when one exists.
- Two Ukraine marks: a trident for weapons made in Ukraine, a blue-yellow strip for foreign ones the military uses; a trident on the case for cartridges in use now.
- New calibers come with modern and well-known weapons, Ukrainian ones included.
- 5.45×39mm and .357 Magnum were added to the original list of 18.

## Open questions

- Add the American M193 (1960s) as a separate record? The 5.56 NATO record starts in 1980.
- Long cartridges near the right edge (.50 BMG, 5.56, .338) are shifted left of their start year.
- Dimension labels in the dialog are too small on phones; planned for stage 6.
- Weak data is listed at the end of `data.md`.

## Working notes

- The dev server does not survive a session: start it with `npm run dev -- --port 5173 --strictPort` in the background.
- Scratchpad scripts and downloaded drawings are lost between sessions.
- The user pushes to GitHub from their own terminal; the SSH key is locked for Claude.
