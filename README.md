# Caliber Atlas

An interactive atlas of bullets and cartridges, from the round lead balls of flintlock muskets to modern calibers.

Each caliber is described by its dimensions in a JSON file. The code turns those dimensions into a profile and draws it as an SVG, with every caliber shown at the same scale. Adding a caliber means adding data, not drawing by hand.

> Work in progress. Fifteen calibers are available so far: .45 long rifle, Charleville, Brown Bess, .577 Enfield, .58 Springfield Minié, .22 Short, .44 Henry, .45 Colt, .45-70 Government, 8mm Lebel, 7.62×54mmR, 9×19mm Parabellum, .45 ACP, .30-06 Springfield and .50 BMG.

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
- [ ] 18 calibers
- [ ] Caliber pages and side-by-side comparison
- [ ] 3D models
- [ ] 50+ calibers, mobile version, Ukrainian and English interface

## Scope

The project covers history and external shape only. It contains no loading data or manufacturing instructions.
