# Where we stopped

Last updated: 2026-12-24. Rewrite this file at the end of each work session; keep it short.

## Done

- Stages 1–3: data schema, geometry, SVG drawings, year timeline with search, 51 calibers.
- The "Дюйми ↔ мм" button opens a table of inch calibers and their metric counterparts.
- Clicking a caliber opens a full card: drawing, service years, description, mass, materials, weapons, approximate values and sources.
- Stage 4: a card has an "add to comparison" button; 2–4 picked calibers open in a dialog with drawings at one scale and a table.
- Hovering a weapon name in the card shows its photo.
- Stage 5: the card switches between the drawing and a rotatable 3D model.

## Next: stage 6

Shotshells (12 gauge, .410) are done. Ukraine marks are done (trident on the case and on Ukrainian weapons, blue-yellow strip for foreign ones in service). English interface is done (flag dropdown in the fixed top bar). The intro "Three centuries in one scroll" is done; at the user's request its year axis is vertical, each item falls into the outline of the next version, and there are five stops before the atlas. It was checked only in an emulated phone, not on a real one.

Code-drawn 3D weapons are in the intro for all five stops (the user liked the style). "Малюк" is drawn without the suppressor, sight and device seen in its photo; its 712 mm length comes from Wikipedia only. The title is flanked by a lineup of atlas calibers; changing numbers and a drafting grid fill the rest. Narrow screens hide the lineup and the numbers (user's decision).

The phone version of the atlas is done (vertical axis, full-screen dialogs, readable drawings), checked only in emulation; the user still has to look at it on a real phone.

Order from here:

1. Hosting is done: https://blue-draft.github.io/caliber-atlas/ (repository `blue-draft/caliber-atlas`; `blue-draft` is the user's neutral GitHub organization for this and future projects, the personal account is `vasylenko-dev`). `.github/workflows/pages.yml` tests, builds and publishes every push to `main`, so a push changes the public site. Checked on 2026-12-24: intro, card, 3D, all 187 photos, both languages. The plan has no required steps left. The site icon and the link card are done. The user plans separate sites about tactical and army aviation, and possibly unrelated projects. Optional idea: outline overlay in the comparison.

The search toolbar is sticky inside the atlas (done). The user has not yet confirmed a check on a real phone; the open on-screen keyboard is the main thing to look at.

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
- Weak data is listed at the end of `data.md`.

## Working notes

- The dev server does not survive a session: start it with `npm run dev -- --port 5173 --strictPort` in the background.
- Scratchpad scripts and downloaded drawings are lost between sessions.
- The user pushes to GitHub from their own terminal; the SSH key is locked for Claude.
