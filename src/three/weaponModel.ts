import {
  Box3,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Path,
  Shape,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import type { WeaponMaterial, WeaponModel, WeaponPart } from './weapons'

const SECTION = 40
const CREASE = 0.6

const looks: Record<WeaponMaterial, { color: number; metalness: number; roughness: number }> = {
  wood: { color: 0x43210f, metalness: 0, roughness: 0.55 },
  brass: { color: 0xb98d3a, metalness: 1, roughness: 0.38 },
  iron: { color: 0x8b8f94, metalness: 1, roughness: 0.42 },
  blued: { color: 0x343b47, metalness: 1, roughness: 0.3 },
  frame: { color: 0x83827f, metalness: 1, roughness: 0.36 },
  rubber: { color: 0x1d1d20, metalness: 0, roughness: 0.55 },
  polymer: { color: 0x26292d, metalness: 0, roughness: 0.42 },
}

type Point = Vector2

/** Зрізає кути: обведений ламаною контур стає плавним. */
function soften(points: Point[], rounds = 2): Point[] {
  if (rounds === 0) return points
  const next = points.flatMap((p, i) => {
    const q = points[(i + 1) % points.length]!
    return [p.clone().lerp(q, 0.25), p.clone().lerp(q, 0.75)]
  })
  return soften(next, rounds - 1)
}

/** Лише зрізає кути на `size` мм: грані лишаються прямими. */
function chamfer(points: Point[], size: number): Point[] {
  if (size === 0) return points
  return points.flatMap((p, i) => {
    const before = points[(i + points.length - 1) % points.length]!
    const after = points[(i + 1) % points.length]!
    return [before, after].map((q) =>
      p.clone().lerp(q, Math.min(0.4, size / p.distanceTo(q))),
    )
  })
}

/** Поверхня крізь перерізи-овали, торці закрито. */
function loft(stations: { x: number; top: number; bottom: number; half: number }[], boxy: boolean) {
  const power = boxy ? 0.72 : 1
  const curve = (v: number) => Math.sign(v) * Math.abs(v) ** power
  const vertices: number[] = []
  const index: number[] = []
  for (const { x, top, bottom, half } of stations)
    for (let j = 0; j < SECTION; j++) {
      const angle = (j / SECTION) * Math.PI * 2
      vertices.push(
        x,
        (top + bottom) / 2 + (curve(Math.cos(angle)) * (top - bottom)) / 2,
        curve(Math.sin(angle)) * half,
      )
    }
  for (let i = 0; i < stations.length - 1; i++)
    for (let j = 0; j < SECTION; j++) {
      const a = i * SECTION + j
      const b = i * SECTION + ((j + 1) % SECTION)
      index.push(a, b, a + SECTION, b, b + SECTION, a + SECTION)
    }
  const last = (stations.length - 1) * SECTION
  for (let j = 1; j < SECTION - 1; j++) index.push(0, j + 1, j, last, last + j, last + j + 1)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setIndex(index)
  return toCreasedNormals(geometry, CREASE)
}

/** Плаский обрис завтовшки `width`, посередині площини, зі скругленими краями. */
function plate(outline: Point[], holes: Point[][], width: number, bevel: number) {
  const shape = new Shape(outline)
  shape.holes.push(...holes.map((hole) => new Path(hole)))
  const geometry = new ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
  })
  geometry.translate(0, 0, bevel - width / 2)
  return toCreasedNormals(geometry, CREASE)
}

/** Шість долів на барабані. */
function flutedOutline(radius: number): Point[] {
  return Array.from({ length: 180 }, (_, i) => {
    const angle = (i / 180) * Math.PI * 2
    const dip = Math.max(0, Math.cos(angle * 6) - 0.35) * radius * 0.17
    return new Vector2(Math.cos(angle) * (radius - dip), Math.sin(angle) * (radius - dip))
  })
}

function meshesOf(part: WeaponPart, mm: number): Mesh[] {
  const at = ([x, y]: readonly [number, number]) => new Vector2(x * mm, -y * mm)
  const material = new MeshStandardMaterial(looks[part.material])
  switch (part.kind) {
    case 'loft': {
      const stations = part.stations.map(([x, top, bottom, half]) => ({
        x: x * mm,
        top: -top * mm,
        bottom: -bottom * mm,
        half,
      }))
      return [new Mesh(loft(stations, part.boxy ?? false), material)]
    }
    case 'plate': {
      const outline = part.outline.map(at)
      const holes = (part.holes ?? []).map((hole) => hole.map(at))
      const shape = part.corner === undefined ? soften(outline) : chamfer(outline, part.corner)
      return [new Mesh(plate(shape, holes, part.width, part.bevel ?? 1), material)]
    }
    case 'wire': {
      const path = new CatmullRomCurve3(
        part.points.map((p) => new Vector3(at(p).x, at(p).y, 0)),
        false,
        'centripetal',
      )
      const mesh = new Mesh(new TubeGeometry(path, part.points.length * 8, part.radius, 12), material)
      mesh.scale.z = part.flat ?? 1
      return [mesh]
    }
    case 'cylinder': {
      const from = at(part.from)
      const to = at(part.to)
      const length = from.distanceTo(to)
      const geometry = plate(flutedOutline(part.radius), [], length, 1.2)
      const mesh = new Mesh(geometry, material)
      const middle = from.clone().add(to).divideScalar(2)
      mesh.position.set(middle.x, middle.y, 0)
      mesh.lookAt(to.x, to.y, 0)
      return [mesh]
    }
    case 'screw': {
      const { x, y } = at(part.at)
      const mesh = new Mesh(new CylinderGeometry(part.radius, part.radius, 1, 24), material)
      mesh.rotation.x = Math.PI / 2
      mesh.position.set(x, y, 0)
      return [mesh]
    }
  }
}

/** Гвинт проходить крізь деталь, на якій сидить, і виступає на 0,6 мм з обох боків. */
function placeScrews(root: Group, parts: readonly WeaponPart[], meshes: Mesh[][]) {
  parts.forEach((part, i) => {
    if (part.kind !== 'screw') return
    const screw = meshes[i]![0]!
    const box = new Box3()
    const { x, y } = screw.position
    let depth = 0
    parts.forEach((other, k) => {
      if (other.kind !== 'plate') return
      box.setFromObject(meshes[k]![0]!)
      if (x > box.min.x && x < box.max.x && y > box.min.y && y < box.max.y)
        depth = Math.max(depth, box.max.z)
    })
    screw.scale.y = (depth + 0.6) * 2
    root.add(screw)
  })
}

/** Макет зброї: ствол уздовж осі X, дуло праворуч, центр у нулі. */
export function buildWeapon(weapon: WeaponModel): Group {
  const inner = new Group()
  const meshes = weapon.parts.map((part) => meshesOf(part, weapon.mmPerPixel))
  weapon.parts.forEach((part, i) => {
    for (const mesh of meshes[i]!) {
      mesh.position.z += part.z ?? 0
      inner.add(mesh)
    }
  })
  inner.updateMatrixWorld(true)
  placeScrews(inner, weapon.parts, meshes)
  inner.rotation.z = weapon.tilt
  const turned = new Group()
  turned.add(inner)
  if (weapon.muzzleLeft) turned.rotation.y = Math.PI
  const root = new Group()
  root.add(turned)
  const box = new Box3().setFromObject(root)
  const center = box.getCenter(new Vector3())
  turned.position.sub(center)
  root.userData.size = box.getSize(new Vector3())
  return root
}
