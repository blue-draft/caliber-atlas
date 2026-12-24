import type { BulletCaliber, Caliber } from '../data/schema'

/** Точка профілю: [відстань уздовж осі, радіус], мм. */
export type Point = readonly [x: number, r: number]

export interface ProfilePart {
  kind: 'case' | 'bullet'
  material: string
  /** Зовнішній контур від дна до вершини; x не спадає. */
  points: Point[]
}

export interface Profile {
  length: number
  maxDiameter: number
  parts: ProfilePart[]
}

type Bullet = BulletCaliber['bullet']
type ElongatedBullet = Extract<Bullet, { length: number }>

const CURVE_STEPS = 48

/** Параметр 0..1 з густішими точками біля вершини, де кривина найбільша. */
const steps = Array.from({ length: CURVE_STEPS + 1 }, (_, i) =>
  Math.sin((i / CURVE_STEPS) * (Math.PI / 2)),
)

function ballPoints(diameter: number): Point[] {
  const r = diameter / 2
  return Array.from({ length: CURVE_STEPS * 2 + 1 }, (_, i) => {
    const angle = (i / (CURVE_STEPS * 2)) * Math.PI
    return [r - r * Math.cos(angle), r * Math.sin(angle)]
  })
}

/** Радіус носа на відстані t від його початку. */
function noseRadius(bullet: ElongatedBullet, t: number): number {
  const { shape, length, tipDiameter } = bullet.nose
  const base = bullet.diameter / 2
  const tip = tipDiameter / 2
  const drop = base - tip
  switch (shape) {
    case 'cone':
      return base - drop * (t / length)
    case 'round':
      return tip + drop * Math.sqrt(Math.max(0, 1 - (t / length) ** 2))
    case 'ogive': {
      // Дуга кола, дотична до циліндричної частини, що проходить через вершину.
      const arc = (length ** 2 + drop ** 2) / (2 * drop)
      return base - arc + Math.sqrt(Math.max(0, arc ** 2 - t ** 2))
    }
  }
}

export function bulletPoints(bullet: Bullet): Point[] {
  if (!('length' in bullet)) return ballPoints(bullet.diameter)

  const r = bullet.diameter / 2
  const noseStart = bullet.length - bullet.nose.length
  const tail: Point[] = bullet.boatTail
    ? [
        [0, bullet.boatTail.endDiameter / 2],
        [bullet.boatTail.length, r],
      ]
    : [[0, r]]
  const grooves = (bullet.grooves ?? []).flatMap((g): Point[] => [
    [g.start, r],
    [g.start, r - g.depth],
    [Math.min(g.start + g.length, noseStart), r],
  ])
  const nose = steps.map((s): Point => {
    const t = s * bullet.nose.length
    return [noseStart + t, noseRadius(bullet, t)]
  })
  return [...tail, ...grooves, ...nose]
}

/** Ділить контур гільзи на металеве дно й решту. */
function splitAt(points: Point[], x: number): [Point[], Point[]] {
  const right = clipFrom(points, x)
  return [[...points.filter((p) => p[0] <= x), right[0]!], right]
}

/** Залишає частину контуру правіше від x. */
function clipFrom(points: Point[], x: number): Point[] {
  const next = points.findIndex((p) => p[0] > x)
  if (next <= 0) return points
  const [x0, r0] = points[next - 1]!
  const [x1, r1] = points[next]!
  return [[x, r0 + ((r1 - r0) * (x - x0)) / (x1 - x0)], ...points.slice(next)]
}

/** Зовнішній профіль: спільна основа для 2D-креслення та 3D-моделі. */
export function buildProfile(caliber: Caliber): Profile {
  if (caliber.type === 'shotshell') {
    const { material, cap, profile } = caliber.case
    const points = profile.map(([x, d]): Point => [x, d / 2])
    const [base, tube] = splitAt(points, cap.height)
    return {
      length: points.at(-1)![0],
      maxDiameter: 2 * Math.max(...points.map((p) => p[1])),
      parts: [
        { kind: 'case', material: cap.material, points: base },
        { kind: 'case', material, points: tube },
      ],
    }
  }

  const { bullet } = caliber
  const whole = bulletPoints(bullet)
  const bulletLength = whole.at(-1)![0]

  if (caliber.type !== 'cartridge') {
    return {
      length: bulletLength,
      maxDiameter: bullet.diameter,
      parts: [{ kind: 'bullet', material: bullet.material, points: whole }],
    }
  }

  const casePoints = caliber.case.profile.map(([x, d]): Point => [x, d / 2])
  const mouth = casePoints.at(-1)![0]
  const offset = caliber.overallLength - bulletLength
  return {
    length: caliber.overallLength,
    maxDiameter: 2 * Math.max(...casePoints.map((p) => p[1])),
    parts: [
      { kind: 'case', material: caliber.case.material, points: casePoints },
      {
        kind: 'bullet',
        material: bullet.material,
        points: clipFrom(whole.map(([x, r]): Point => [x + offset, r]), mouth),
      },
    ],
  }
}

/** Останнє місце, де куля має повний діаметр: далі починається ніс. */
export function noseStartOf(caliber: Caliber, { length }: Profile): number {
  if (caliber.type === 'shotshell') return length
  const { bullet } = caliber
  return 'length' in bullet ? length - bullet.nose.length : length / 2
}

/** Найдовша рівна ділянка гільзи: її середина й найменший діаметр. */
export function widestSpan(points: Point[]): { x: number; diameter: number } {
  let best = { length: 0, x: 0, diameter: 0 }
  points.slice(1).forEach(([x1, r1], i) => {
    const [x0, r0] = points[i]!
    if (x1 - x0 > best.length)
      best = { length: x1 - x0, x: (x0 + x1) / 2, diameter: 2 * Math.min(r0, r1) }
  })
  return { x: best.x, diameter: best.diameter }
}

/** Об'єм тіла обертання, мм³. */
export function volume(points: Point[]): number {
  return points.slice(1).reduce((sum, [x1, r1], i) => {
    const [x0, r0] = points[i]!
    return sum + (Math.PI / 3) * (x1 - x0) * (r0 ** 2 + r0 * r1 + r1 ** 2)
  }, 0)
}

/** Місце для знака на гільзі: найдовший рівний відрізок найдовшої її частини. */
export function caseMark({ parts }: Profile): { x: number; diameter: number } {
  const span = ({ points }: ProfilePart) => points.at(-1)![0] - points[0]![0]
  const longest = parts.filter((p) => p.kind === 'case').toSorted((a, b) => span(b) - span(a))[0]!
  return widestSpan(longest.points)
}
