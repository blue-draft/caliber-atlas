import {
  BoxGeometry,
  CircleGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  RingGeometry,
  Vector2,
  type Object3D,
} from 'three'
import type { Caliber } from '../data/schema'
import { hiddenParts, shotshellPrimer } from '../geometry/hidden'
import { buildProfile } from '../geometry/profile'
import { smoothRuns } from '../geometry/runs'

const SEGMENTS = 96
/** Кількість складок на кінці дробового набою. */
const FOLDS = 6

const COPPER = { color: 0xc27448, metalness: 1, roughness: 0.32 }
const BRASS = { color: 0xd6a63f, metalness: 1, roughness: 0.28 }
const STEEL = { color: 0xb4bac0, metalness: 1, roughness: 0.4 }
export const surfaces: Record<string, typeof COPPER> = {
  brass: BRASS,
  copper: COPPER,
  'copper-jacketed': COPPER,
  'bimetal-jacketed': COPPER,
  'copper-alloy': COPPER,
  steel: STEEL,
  'cupronickel-jacketed': { color: 0xc9c8c2, metalness: 1, roughness: 0.3 },
  plastic: { color: 0xb3261e, metalness: 0, roughness: 0.45 },
  'yellow-plastic': { color: 0xe0b020, metalness: 0, roughness: 0.45 },
  lead: { color: 0x7d838b, metalness: 0.75, roughness: 0.6 },
}

/** Виріб уздовж осі X, центр у нулі. */
export function buildModel(caliber: Caliber): Group {
  const { parts, length } = buildProfile(caliber)
  // Тіло обертання будується навколо осі Y, тому групу покладено на бік.
  const body = new Group()
  body.rotation.z = -Math.PI / 2
  for (const { points, material } of parts) {
    const surface = new MeshStandardMaterial({ ...surfaces[material], side: DoubleSide })
    for (const run of smoothRuns(points)) {
      const outline = run.map(([x, r]) => new Vector2(r, x - length / 2))
      body.add(new Mesh(new LatheGeometry(outline, SEGMENTS), surface))
    }
  }
  if (caliber.type === 'shotshell') {
    // Згин «зіркою» на кінці гільзи, умовно.
    const crease = caliber.case.profile.at(-1)![1] * 0.44
    for (let i = 0; i < FOLDS; i++) {
      const line = new Mesh(
        new BoxGeometry(crease, 0.05, 0.25),
        new MeshStandardMaterial({ color: 0x5a100c, roughness: 1 }),
      )
      const angle = (i / FOLDS) * Math.PI * 2
      line.position.set((Math.cos(angle) * crease) / 2, length / 2, (-Math.sin(angle) * crease) / 2)
      line.rotation.y = angle
      body.add(line)
    }
  }
  const primer =
    caliber.type === 'shotshell'
      ? shotshellPrimer
      : caliber.type === 'cartridge' && hiddenParts(caliber).primer
  if (primer) {
    const r = primer.diameter / 2
    const cap = new Mesh(new CircleGeometry(r - 0.1, SEGMENTS), new MeshStandardMaterial(STEEL))
    const gap = new Mesh(
      new RingGeometry(r - 0.1, r + 0.08, SEGMENTS),
      new MeshStandardMaterial({ color: 0x2a2118, roughness: 1 }),
    )
    for (const mesh of [cap, gap]) {
      mesh.rotation.x = Math.PI / 2
      mesh.position.y = -length / 2 - 0.02
      body.add(mesh)
    }
  }
  return body
}

/** Звільняє пам'ять відеокарти: Three.js сам цього не робить. */
export function disposeObject(root: Object3D) {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    object.material.dispose()
  })
}
