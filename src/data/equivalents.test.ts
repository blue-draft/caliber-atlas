import { expect, it } from 'vitest'
import { calibers } from './index'
import { calibersOf, equivalents, inchToMm } from './equivalents'

it('переводить дюйми в міліметри', () => {
  expect(inchToMm('.357')).toBeCloseTo(9.07, 2)
  expect(inchToMm('.50')).toBeCloseTo(12.7, 5)
})

it.each(calibers)('$id є рівно в одному рядку таблиці', (c) => {
  expect(equivalents.filter((row) => calibersOf(row, [c]).length > 0)).toHaveLength(1)
})

it.each(equivalents.filter((row) => row.metric))('$inch близький до $metric', (row) => {
  for (const name of row.metric!.split(';')) {
    const mm = parseFloat(name.replace(',', '.'))
    expect(Math.abs(inchToMm(row.inch) / mm - 1)).toBeLessThan(0.075)
  }
})
