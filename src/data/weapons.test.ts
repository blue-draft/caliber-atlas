import { expect, it } from 'vitest'
import { calibers } from './index'
import { weaponPhoto, weaponPhotos } from './weapons'

const files = Object.keys(import.meta.glob('../assets/weapons/*')).map((p) => p.split('/').at(-1))

it('кожне фото має файл, а кожен файл має автора й ліцензію', () => {
  expect(Object.values(weaponPhotos).map((p) => p.file).sort()).toEqual(files.sort())
})

it('кожне фото належить зброї з якогось запису', () => {
  const names = new Set(calibers.flatMap((c) => c.weapons))
  expect(Object.keys(weaponPhotos).filter((name) => !names.has(name))).toEqual([])
})

it('зброя без фото не ламає картку', () => {
  expect(weaponPhoto('АК-74')?.src).toBeTruthy()
  expect(weaponPhoto('Невідома')).toBeUndefined()
})
