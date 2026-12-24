import { expect, it } from 'vitest'
import { calibers } from './index'
import { weaponPhoto, weaponPhotos } from './weapons'

const files = Object.keys(import.meta.glob('../assets/weapons/*')).map((p) => p.split('/').at(-1))

it('кожне фото має файл, а кожен файл має автора й ліцензію', () => {
  expect(Object.values(weaponPhotos).map((p) => p.file).sort()).toEqual(files.sort())
})

it('кожне фото належить зброї з якогось запису', () => {
  const used = new Set(calibers.flatMap((c) => c.weapons.flatMap((w) => [w, `${w}|${c.id}`])))
  expect(Object.keys(weaponPhotos).filter((key) => !used.has(key))).toEqual([])
})

it('бере фото під калібр, а без нього загальне', () => {
  const file = (id: string) => weaponPhoto('Desert Eagle', id)?.file
  expect(file('357-magnum')).toBe('desert-eagle-357.jpg')
  expect(file('44-magnum')).toBe('desert-eagle-44.jpg')
  expect(file('50-ae')).toBe('desert-eagle.jpg')
})

it('зброя без фото не ламає картку', () => {
  expect(weaponPhoto('АК-74', '5-45x39')?.src).toBeTruthy()
  expect(weaponPhoto('Невідома', '5-45x39')).toBeUndefined()
})
