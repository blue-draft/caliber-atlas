import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { TRYZUB_CENTER, TRYZUB_SIDE } from '../components/tryzubPaths'
import type { Caliber } from '../data/schema'
import { usedByUkraine } from '../data/ukraine'
import { envelope, radiusAt } from '../geometry/envelope'
import { buildProfile, caseMark } from '../geometry/profile'
import { buildModel, disposeObject, surfaces } from './model'
import { buildWeapon } from './weaponModel'
import type { WeaponModel } from './weapons'

/** Вузьке поле: близький кінець набою не роздувається й не закриває підпис. */
const FIELD_OF_VIEW = 10
const RINGS = 600
const SEGMENTS = 72
/** Нахил до глядача й початковий поворот, рад. */
const TILT = 0.17
const START_TURN = -0.5
/** Швидкість обертання, рад/с. */
const SPIN = 0.35

/** Скільки зброя стоїть за набоєм, мм: він пролітає перед нею. */
const BEHIND = 60

export interface WeaponFrame {
  index: number
  /** Центр у пікселях і найбільший розмір на екрані. */
  x: number
  y: number
  width: number
  height: number
}

export interface Frame {
  weapon?: WeaponFrame
  /** Індекси виробів і перетворення між ними. */
  from: number
  to: number
  mix: number
  align: number
  /** Центр виробу в пікселях. */
  x: number
  y: number
  /** Спільний масштаб і додаткове зменшення виробу. */
  pxPerMm: number
  scale: number
  /** Секунди від попереднього кадру. */
  dt: number
}

export interface IntroScene {
  draw(frame: Frame): void
  resize(width: number, height: number): void
  dispose(): void
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Числа контуру для перетворення: x, r, колір, шорсткість, металевість кожного кільця. */
function ringsOf(caliber: Caliber) {
  const color = new Color()
  return envelope(buildProfile(caliber), RINGS).map(({ x, r, material }) => {
    const surface = surfaces[material]!
    color.set(surface.color)
    return [x, r, color.r, color.g, color.b, surface.roughness, surface.metalness]
  })
}
type Rings = ReturnType<typeof ringsOf>

/** Поверхня, яка перетікає з одного виробу в інший. */
function createMorph() {
  // Крайні кільця подвоєно: пласкі торці мають власні нормалі й сходяться на осі.
  const rows = RINGS + 4
  const columns = SEGMENTS + 1
  const position = new BufferAttribute(new Float32Array(rows * columns * 3), 3)
  const normal = new BufferAttribute(new Float32Array(rows * columns * 3), 3)
  const color = new BufferAttribute(new Float32Array(rows * columns * 3), 3)
  const surface = new BufferAttribute(new Float32Array(rows * columns * 2), 2)
  const index: number[] = []
  for (let i = 0; i < rows - 1; i++)
    for (let j = 0; j < SEGMENTS; j++) {
      const a = i * columns + j
      const b = a + columns
      index.push(a, a + 1, b, a + 1, b + 1, b)
    }
  const geometry = new BufferGeometry()
  geometry.setIndex(index)
  geometry.setAttribute('position', position)
  geometry.setAttribute('normal', normal)
  geometry.setAttribute('color', color)
  geometry.setAttribute('surface', surface)

  const material = new MeshStandardMaterial({ vertexColors: true })
  // Свинець і латунь блищать по-різному, а матеріал у Three.js один на всю поверхню.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 surface;\nvarying vec2 vSurface;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurface = surface;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSurface;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurface.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurface.y;')
  }

  const circle = Array.from({ length: columns }, (_, j) => {
    const angle = (j / SEGMENTS) * Math.PI * 2
    return [Math.cos(angle), Math.sin(angle)] as const
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false

  const update = (from: Rings, to: Rings, t: number) => {
    const rings = from.map((a, i) => a.map((value, k) => lerp(value, to[i]![k]!, t)))
    const setRow = (row: number, ring: number[], r: number, nx: number, nr: number) => {
      circle.forEach(([cos, sin], j) => {
        const v = row * columns + j
        position.setXYZ(v, ring[0]!, r * cos, r * sin)
        normal.setXYZ(v, nx, nr * cos, nr * sin)
        color.setXYZ(v, ring[2]!, ring[3]!, ring[4]!)
        surface.setXY(v, ring[5]!, ring[6]!)
      })
    }
    const first = rings[0]!
    const last = rings[RINGS - 1]!
    setRow(0, first, 0, -1, 0)
    setRow(1, first, first[1]!, -1, 0)
    rings.forEach((ring, i) => {
      const before = rings[Math.max(0, i - 1)]!
      const after = rings[Math.min(RINGS - 1, i + 1)]!
      const dx = after[0]! - before[0]!
      const dr = after[1]! - before[1]!
      const size = Math.hypot(dx, dr) || 1
      setRow(i + 2, ring, ring[1]!, -dr / size, dx / size)
    })
    setRow(rows - 2, last, last[1]!, 1, 0)
    setRow(rows - 1, last, 0, 1, 0)
    for (const attribute of [position, normal, color, surface]) attribute.needsUpdate = true
  }
  return { mesh, update }
}

/** Тризуб на гільзі з обох боків. Висота знака йде по колу, ширина – уздовж осі. */
function tryzubDecals(caliber: Caliber): Group {
  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = 200 * scale
  canvas.height = 120 * scale
  const context = canvas.getContext('2d')!
  context.setTransform(0, -scale, scale, 0, -12.5 * scale, 60 * scale)
  context.fillStyle = '#241a08'
  context.fill(new Path2D(TRYZUB_CENTER))
  context.fill(new Path2D(TRYZUB_SIDE))
  context.scale(-1, 1)
  context.fill(new Path2D(TRYZUB_SIDE))
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  const profile = buildProfile(caliber)
  const { x, diameter } = caseMark(profile)
  const height = diameter * 0.66
  // Гільза конічна: поверхня має бути над нею по всій ширині знака.
  const width = height * 0.6
  const shell = profile.parts.find((p) => p.kind === 'case' && p.points.at(-1)![0] > x)!
  const radius = radiusAt(shell.points, x - width / 2) + 0.03
  const arc = height / radius
  const group = new Group()
  for (const back of [false, true]) {
    const start = -arc / 2 + (back ? Math.PI : 0)
    const geometry = new CylinderGeometry(radius, radius, width, 24, 1, true, start, arc)
    if (back) {
      const uv = geometry.getAttribute('uv')
      for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getX(i), 1 - uv.getY(i))
    }
    const material = new MeshStandardMaterial({
      map: texture,
      transparent: true,
      metalness: 0.3,
      roughness: 0.6,
    })
    const decal = new Mesh(geometry, material)
    decal.position.y = x - profile.length / 2
    group.add(decal)
  }
  group.userData.texture = texture
  return group
}

/** Сцена вступу. Кидає помилку, якщо WebGL недоступний. */
export function createIntroScene(
  host: HTMLElement,
  calibers: Caliber[],
  weapons: WeaponModel[],
): IntroScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  host.append(renderer.domElement)

  const scene = new Scene()
  const generator = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = generator.fromScene(room, 0.04)
  scene.environment = environment.texture
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 5000)

  const holder = new Group()
  scene.add(holder)
  const rings = calibers.map(ringsOf)
  const decals: Group[] = []
  const models = calibers.map((caliber) => {
    const model = buildModel(caliber)
    if (usedByUkraine(caliber.id)) {
      const decal = tryzubDecals(caliber)
      decals.push(decal)
      model.add(decal)
    }
    holder.add(model)
    return model
  })
  const weaponGroups = weapons.map((weapon) => {
    const group = buildWeapon(weapon)
    scene.add(group)
    return group
  })
  const morph = createMorph()
  holder.add(morph.mesh)

  // Шейдери готуються заздалегідь, щоб перша прокрутка не смикалася.
  morph.update(rings[0]!, rings[0]!, 0)
  renderer.compile(scene, camera)

  let width = 1
  let height = 1
  let turn = START_TURN
  let tilt = TILT
  let dragging: number | undefined
  /** Тягнуть зброю, а не набій. */
  let onWeapon = false
  let weaponTurn = 0
  let weaponTop = Infinity
  let clock = 0
  let lastX = 0
  let lastY = 0

  const canvas = renderer.domElement
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    dragging = e.pointerId
    onWeapon = e.offsetY > weaponTop
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    if (e.pointerId !== dragging) return
    if (onWeapon) weaponTurn += (e.clientX - lastX) * 0.008
    else turn += (e.clientX - lastX) * 0.008
    // Палець угору або вниз прокручує сторінку, тож нахил лише для мишки.
    if (e.pointerType === 'mouse' && !onWeapon)
      tilt = Math.min(1.2, Math.max(-1.2, tilt + (e.clientY - lastY) * 0.008))
    lastX = e.clientX
    lastY = e.clientY
  }
  const up = (e: PointerEvent) => {
    if (e.pointerId === dragging) dragging = undefined
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  return {
    draw({ from, to, mix, align, x, y, pxPerMm, scale, dt, weapon }) {
      if (dragging === undefined || onWeapon) {
        if (align === 0) turn += SPIN * dt
        tilt += (TILT - tilt) * Math.min(1, dt * 1.5)
      }
      // Рівно боком, носом праворуч, як намальований контур.
      const flat = Math.round(turn / (Math.PI * 2)) * Math.PI * 2
      holder.rotation.set(lerp(tilt, 0, align), lerp(turn, flat, align), 0)

      const resting = from === to || mix <= 0 ? from : mix >= 1 ? to : undefined
      models.forEach((model, i) => {
        model.visible = i === resting
      })
      morph.mesh.visible = resting === undefined
      if (resting === undefined) morph.update(rings[from]!, rings[to]!, mix)

      // Одиниця сцени – міліметр: на відстані distance він займає pxPerMm пікселів.
      const distance = height / (2 * pxPerMm * Math.tan((FIELD_OF_VIEW * Math.PI) / 360))
      camera.position.set(0, 0, distance)
      holder.scale.setScalar(scale)
      holder.position.set((x - width / 2) / pxPerMm, (height / 2 - y) / pxPerMm, 0)

      clock += dt
      if (dragging === undefined || !onWeapon) weaponTurn *= Math.exp(-dt * 1.2)
      weaponTop = weapon ? weapon.y - weapon.height / 2 : Infinity
      weaponGroups.forEach((group, i) => {
        group.visible = i === weapon?.index
        if (!group.visible) return
        // Далі від камери все меншає, тож розмір і зсув збільшено на стільки ж.
        const far = (distance + BEHIND) / distance / pxPerMm
        const { size } = group.userData
        group.scale.setScalar(Math.min(weapon!.width / size.x, weapon!.height / size.y) * far)
        group.position.set((weapon!.x - width / 2) * far, (height / 2 - weapon!.y) * far, -BEHIND)
        // Похитується, а не крутиться: з торця зброю не впізнати.
        group.rotation.set(0.12, Math.sin(clock * 0.45) * 0.5 + weaponTurn, 0)
      })
      renderer.render(scene, camera)
    },
    resize(w, h) {
      width = w
      height = h
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    },
    dispose() {
      disposeObject(scene)
      for (const decal of decals) decal.userData.texture.dispose()
      environment.dispose()
      room.dispose()
      generator.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
