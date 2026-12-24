import { calibers } from './data'
import { buildProfile } from './geometry/profile'

export const stopIds = [
  'brown-bess',
  'springfield-1861',
  '45-colt',
  '30-06-springfield',
  '5-56x45-nato',
] as const
export type StopId = (typeof stopIds)[number]

export const introCalibers = stopIds.map((id) => calibers.find((c) => c.id === id)!)
export const stopYears = introCalibers.map((c) => c.service.from)

/** Шеренга обабіч назви: ліворуч давніші, праворуч новіші. */
const lineupIds = [
  ['charleville', 'enfield-1853', '44-henry', '45-70-government'],
  ['9x19-parabellum', '7-62x39', '7-62x51-nato', '5-45x39'],
]
export const lineup = lineupIds.map((ids) => ids.map((id) => calibers.find((c) => c.id === id)!))

/** Кількість падінь: між зупинками й останнє, до сьогодення перед атласом. */
export const STEPS = stopIds.length

const clamp = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t))

/** Частки кроку: коли виріб зривається й коли влучає в наступний контур. */
const DROP = 0.12
const HIT = 0.62

export interface Stage {
  /** Рядок шкали, з якого виріб падає; наступний рядок – from + 1. */
  from: number
  /** Перетворення на наступну версію, 0..1. */
  mix: number
  /** Де виріб на шкалі, у рядках. */
  item: number
  /** Який рядок шкали стоїть посередині екрана. */
  tape: number
  /** 1 – виріб лежить рівно боком і збігається з контуром. */
  align: number
}

/** Кадр на кроці p (0..STEPS). Виріб падає швидше за шкалу, тому на екрані летить униз. */
export function stageAt(p: number): Stage {
  const from = Math.min(STEPS - 1, Math.max(0, Math.floor(p)))
  const f = clamp(p - from)
  return {
    from,
    mix: smooth((f - 0.42) / 0.28),
    item: from + clamp((f - DROP) / (HIT - DROP)) ** 2,
    tape: from + smooth((f - 0.15) / 0.75),
    // Після останнього падіння набій так і лишається лежати на шкалі.
    align: Math.min(
      smooth((f - DROP) / 0.36),
      from === STEPS - 1 ? 1 : 1 - smooth((f - 0.72) / 0.25),
    ),
  }
}

/** Видимість підпису рядка: зникає до падіння, з'являється після влучання. */
export function captionOpacity(row: number, p: number): number {
  return p >= row ? 1 - smooth((p - row - 0.04) / 0.16) : smooth((p - row + 0.32) / 0.22)
}

/**
 * Зброя на екрані: чия вона і де, від 1 (ще праворуч за краєм) через 0 (на місці) до -1.
 * Лишається до середини падіння, а остання вже не від'їжджає.
 */
export function weaponAt(p: number): { row: number; shift: number } {
  const row = Math.min(STEPS - 1, Math.floor(p + 0.4))
  if (row === STEPS - 1 && p >= row) return { row, shift: 0 }
  return { row, shift: p >= row ? 0 - smooth((p - row - 0.35) / 0.25) : 1 - smooth((p - row + 0.4) / 0.3) }
}

/** Видимість контуру: коротко на покинутому місці й довше там, куди виріб падає. */
export function outlineOpacity(row: number, p: number): number {
  if (p >= row) return Math.min(smooth((p - row - DROP) / 0.12), 1 - smooth((p - row - 0.26) / 0.12))
  return Math.min(smooth((p - row + 0.68) / 0.18), 1 - smooth((p - row + 0.3) / 0.15))
}

export interface Stat {
  value: number
  approximate: boolean
}

/** Діаметр і маса кулі та повна довжина кожного виробу вступу. */
const stopStats = introCalibers.map((c): Record<StatKey, Stat> => {
  if (c.type === 'shotshell') throw new Error(`${c.id}: у вступі потрібна куля`)
  const has = (...fields: (typeof c.approximate)[number][]) =>
    fields.some((field) => c.approximate.includes(field))
  const lengthField =
    c.type === 'cartridge' ? 'overallLength' : c.type === 'minie' ? 'bullet.length' : 'bullet.diameter'
  return {
    diameter: { value: c.bullet.diameter, approximate: has('bullet.diameter') },
    mass: { value: c.bullet.mass, approximate: has('bullet.mass') },
    length: { value: buildProfile(c).length, approximate: has(lengthField) },
  }
})

export const statKeys = ['diameter', 'mass', 'length'] as const
export type StatKey = (typeof statKeys)[number]

/** Числа біля виробу: перетікають разом із його формою. */
export function statAt(key: StatKey, p: number): Stat {
  const { from, mix } = stageAt(p)
  const a = stopStats[from]![key]
  const b = stopStats[Math.min(from + 1, STEPS - 1)]![key]
  return {
    value: a.value + (b.value - a.value) * mix,
    approximate: mix < 0.5 ? a.approximate : b.approximate,
  }
}

/** Рік навпроти середини екрана; останній рядок – `now`. */
export function yearAt(p: number, now: number): number {
  const { from, tape } = stageAt(p)
  const years = [...stopYears, now]
  return Math.round(years[from]! + (years[from + 1]! - years[from]!) * (tape - from))
}
