import { Vector3 } from 'three'
import { expect, test } from 'vitest'
import { calibers } from '../data'
import { buildWeapon } from './weaponModel'
import { weaponModels } from './weapons'

const entries = Object.entries(weaponModels)

test.each(entries)('%s: зброя належить калібру, а довжина макета відповідає джерелу', (id, weapon) => {
  expect(calibers.find((c) => c.id === id)!.weapons).toContain(weapon.name)
  const size: Vector3 = buildWeapon(weapon).userData.size
  expect(size.x / weapon.length).toBeGreaterThan(0.97)
  expect(size.x / weapon.length).toBeLessThan(1.03)
})
