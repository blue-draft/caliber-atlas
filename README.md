# Caliber Atlas

An interactive atlas of bullets and cartridges, from the round lead balls of flintlock muskets to modern calibers.

**[Open the atlas](https://vasylenko-dev.github.io/caliber-atlas/)**

Each caliber is described by its dimensions in a JSON file. The code turns those dimensions into a profile and draws it as an SVG, with every caliber shown at the same scale. Adding a caliber means adding data, not drawing by hand.

The atlas has 51 calibers: musket balls and Minié bullets, historical and modern rifle and pistol cartridges from .22 Short to 14.5×114mm, and 12 gauge, 20 gauge and .410 shotshells.

## Tech stack

- **Vite, React, TypeScript**: static site, no backend
- **SVG**: dimensioned 2D drawings
- **Zod**: validation of the caliber data
- **Vitest**: data and geometry tests
- **Three.js**: 3D models built from the same profiles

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
- [x] 51 calibers, including shotshells
- [x] Caliber cards and side-by-side comparison
- [x] 3D models
- [x] Ukrainian and English interface
- [x] Scroll-through intro
- [x] Mobile version
- [x] Public site on GitHub Pages, updated on every push to `main`

## Scope

The project covers history and external shape only. It contains no loading data or manufacturing instructions.
