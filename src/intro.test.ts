import { expect, test } from 'vitest'
import {
  captionOpacity,
  introCalibers,
  lineup,
  outlineOpacity,
  stageAt,
  statAt,
  STEPS,
  stopYears,
  weaponAt,
  yearAt,
} from './intro'

const steps = Array.from({ length: 501 }, (_, i) => (i / 500) * STEPS)

test('усі вироби вступу є в атласі, роки йдуть за зростанням', () => {
  expect(introCalibers.every(Boolean)).toBe(true)
  expect(stopYears).toEqual([1722, 1855, 1873, 1906, 1980])
})

test('на зупинці виріб стоїть на своєму рядку посередині екрана', () => {
  for (let i = 0; i < STEPS; i++)
    expect(stageAt(i)).toEqual({ from: i, mix: 0, item: i, tape: i, align: 0 })
  expect(stageAt(STEPS)).toMatchObject({ mix: 1, item: STEPS, tape: STEPS, align: 1 })
})

test('виріб помітно падає й не вертається вгору по шкалі', () => {
  const stages = steps.map(stageAt)
  stages.slice(1).forEach((s, i) => expect(s.item).toBeGreaterThanOrEqual(stages[i]!.item))
  const drop = Math.max(...stages.map((s) => s.item - s.tape))
  expect(drop).toBeGreaterThan(0.2)
  expect(drop).toBeLessThan(0.45)
})

test('у мить влучання виріб лежить рівно, як контур', () => {
  expect(stageAt(1.62)).toMatchObject({ item: 2, align: 1 })
  expect(outlineOpacity(2, 1.62)).toBe(1)
  expect(outlineOpacity(2, 2)).toBe(0)
})

test('підпис видно на зупинці й не видно під час падіння', () => {
  expect(captionOpacity(1, 1)).toBe(1)
  expect(captionOpacity(1, 1.3)).toBe(0)
  expect(captionOpacity(2, 1.5)).toBe(0)
})

test('рік відповідає зупинці й не йде назад', () => {
  stopYears.forEach((year, i) => expect(yearAt(i, 2026)).toBe(year))
  expect(yearAt(STEPS, 2026)).toBe(2026)
  const years = steps.map((p) => yearAt(p, 2026))
  expect(years).toEqual(years.toSorted((a, b) => a - b))
})

test('зброя не зникає від невеликої прокрутки, а остання лишається до атласу', () => {
  expect(weaponAt(1)).toEqual({ row: 1, shift: 0 })
  expect(weaponAt(1.35).shift).toBeCloseTo(0)
  expect(weaponAt(1.59).shift).toBeLessThan(-0.99)
  expect(weaponAt(1.61)).toMatchObject({ row: 2 })
  expect(weaponAt(1.61).shift).toBeGreaterThan(0.99)
  expect(weaponAt(STEPS)).toEqual({ row: STEPS - 1, shift: 0 })
})

test('шеренга біля назви йде за роками', () => {
  const years = lineup.flat().map((c) => c.service.from)
  expect(years).toHaveLength(8)
  expect(years).toEqual(years.toSorted((a, b) => a - b))
})

test('числа на зупинках точні, а між ними проміжні', () => {
  expect(statAt('mass', 0)).toEqual({ value: 32, approximate: true })
  expect(statAt('mass', 3).value).toBe(9.72)
  expect(statAt('length', 0).value).toBeCloseTo(17.53)
  expect(statAt('length', 3).value).toBe(84.84)
  expect(statAt('diameter', STEPS)).toEqual({ value: 5.7, approximate: false })
  const between = statAt('mass', 2.55).value
  expect(between).toBeLessThan(16.52)
  expect(between).toBeGreaterThan(9.72)
})
