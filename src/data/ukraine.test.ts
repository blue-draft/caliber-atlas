import { expect, it } from 'vitest'
import { calibers } from './index'
import { splitWeapons, ukraine, usedByUkraine } from './ukraine'

it('позначки стоять лише на наявних набоях і зброї', () => {
  const ids = calibers.map((c) => c.id)
  expect(ukraine.calibers.filter((id) => !ids.includes(id))).toEqual([])
  const names = new Set(calibers.filter((c) => usedByUkraine(c.id)).flatMap((c) => c.weapons))
  expect(Object.keys(ukraine.weapons).filter((name) => !names.has(name))).toEqual([])
})

it.each(ukraine.calibers)('%s підтверджено зброєю з джерелом', (id) => {
  const { weapons } = calibers.find((c) => c.id === id)!
  expect(splitWeapons(weapons).marked).not.toEqual([])
})

it('українська зброя йде першою, решта окремо', () => {
  expect(splitWeapons(['M14', 'HK G3', 'UAR-10', 'M60'])).toEqual({
    marked: ['UAR-10', 'HK G3'],
    rest: ['M14', 'M60'],
  })
})
