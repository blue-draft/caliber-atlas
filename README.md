# Caliber Atlas

An interactive atlas of bullets and cartridges, from the round lead balls of flintlock muskets to modern calibers.

Each caliber is described by its dimensions in a JSON file. The code turns those dimensions into a profile and draws it as an SVG, with every caliber shown at the same scale. Adding a caliber means adding data, not drawing by hand.

> Work in progress. Thirty-one calibers are available so far: .45 long rifle, Charleville, Brown Bess, .577 Enfield, .58 Springfield Minié, .22 Short, .22 Long Rifle, .44 Henry, 12 gauge, .45 Colt, .45-70 Government, .410 bore, 8mm Lebel, 7.62×54mmR, 9×19mm Parabellum, .380 ACP, .45 ACP, .30-06 Springfield, .50 BMG, 12.7×108mm, .357 Magnum, 14.5×114mm, 7.62×39mm, 9×18mm Makarov, 7.62×51mm NATO, .44 Magnum, 5.45×39mm, 5.56×45mm NATO, .50 Action Express, .338 Lapua Magnum and .40 S&W.

## Tech stack

- **Vite, React, TypeScript**: static site, no backend
- **SVG**: dimensioned 2D drawings
- **Zod**: validation of the caliber data
- **Vitest**: data and geometry tests
- **Three.js** via react-three-fiber: planned for 3D models built from the same profiles

## Getting started

Requires Node.js and npm (developed on Node.js 22).

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run the tests |
| `npm run build` | Type-check and build the site |
| `npm run preview` | Serve the built site locally |

## Data

Every record lists its sources, and uncertain dimensions are marked as approximate. Case dimensions of modern cartridges come from SAAMI and C.I.P. drawings and are maximum values.

## Roadmap

- [x] Data schema and the first calibers
- [x] Profile geometry and 2D drawings
- [x] Main screen with a year timeline and search
- [x] First 41 calibers, including shotshells
- [x] Caliber cards and side-by-side comparison
- [x] 3D models
- [x] Ukrainian and English interface
- [x] Scroll-through intro
- [x] Mobile version
- [ ] 50+ calibers

## Scope

The project covers history and external shape only. It contains no loading data or manufacturing instructions.
