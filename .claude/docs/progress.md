# Where we stopped

Last updated: 2026-12-24. Rewrite this file at the end of each work session; keep it short.

## Done

- Stages 1–3: data schema, geometry, SVG drawings, year timeline with search, 20 calibers.
- The "Дюйми ↔ мм" button opens a table of inch calibers and their metric counterparts.
- Clicking a caliber opens a dialog with the drawing, service years and description.

## Next: stage 4

1. Extend the dialog (`src/components/CaliberDialog.tsx`) into a full card: bullet mass and material, case material, weapons, sources with links, a note on approximate values. All of this is already in the data.
2. Compare 2–4 calibers side by side or overlaid, at the same scale.

The user has not yet approved a design for the comparison. Show the result in the browser before proposing a commit.

## Decisions made by the user

- The main screen is a real year axis, not rows of buttons. No epoch or type filters; the type is shown in parentheses.
- The drawing opens in a modal dialog.
- 5.45×39mm and .357 Magnum were added to the original list of 18.

## Open questions

- Add the American M193 (1960s) as a separate record? The 5.56 NATO record starts in 1980.
- .45 Colt served twice (1873–1892, 1909–1917), but `service` holds one period.
- Long cartridges near the right edge (.50 BMG, 5.56, .338) are shifted left of their start year.
- Dimension labels in the dialog are too small on phones; planned for stage 6.
- Weak data is listed at the end of `data.md`.

## Working notes

- The dev server does not survive a session: start it with `npm run dev -- --port 5173 --strictPort` in the background.
- Scratchpad scripts and downloaded drawings are lost between sessions.
- The user pushes to GitHub from their own terminal; the SSH key is locked for Claude.
