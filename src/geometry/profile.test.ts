import { describe, expect, it } from 'vitest'
import { calibers } from '../data'
import { buildProfile, bulletPoints, volume, widestSpan } from './profile'

const withBullet = calibers.filter((c) => c.type !== 'shotshell')
const get = (id: string) => withBullet.find((c) => c.id === id)!
const bullet = {
  diameter: 10,
  length: 30,
  mass: 10,
  material: 'lead' as const,
  nose: { shape: 'ogive' as const, length: 20, tipDiameter: 2 },
}

describe.each(calibers.map((c) => [c.id, c] as const))('профіль %s', (_, c) => {
  const profile = buildProfile(c)

  it('неперервний за довжиною, від дна до вершини', () => {
    const xs = profile.parts.flatMap((p) => p.points.map((point) => point[0]))
    expect(xs[0]).toBe(0)
    expect(xs.at(-1)).toBeCloseTo(profile.length, 6)
    expect(xs).toEqual([...xs].sort((a, b) => a - b))
  })

  it('має скінченні невід’ємні радіуси й не ширший за заявлене', () => {
    for (const [, r] of profile.parts.flatMap((p) => p.points)) {
      expect(r).toBeGreaterThanOrEqual(0)
      expect(r).toBeLessThanOrEqual(profile.maxDiameter / 2 + 1e-9)
    }
  })

  it.runIf(c.type !== 'shotshell')('куля зберігає справжній діаметр і узгоджується зі своєю масою', () => {
    if (c.type === 'shotshell') return
    const points = bulletPoints(c.bullet)
    expect(2 * Math.max(...points.map((p) => p[1]))).toBeCloseTo(c.bullet.diameter, 6)
    // Густина за зовнішнім об'ємом: свинець 11.34, менше через канавки й порожнисте дно;
    // оболонкові кулі легші, особливо зі сталевим осердям; латунь близько 8.7.
    // Осердя SS190 зі сталі й алюмінію.
    const byId: Record<string, number[]> = { '5-7x28': [4.3, 5.2] }
    const [min, max] = byId[c.id] ?? { lead: [9.3, 11.6], brass: [8.2, 9.1], 'copper-alloy': [8.2, 9.1], 'bimetal-jacketed': [7.2, 9.5] }[
      c.bullet.material as string
    ] ?? [7.8, 11.3]
    const density = (c.bullet.mass / volume(points)) * 1000
    expect(density).toBeGreaterThan(min!)
    expect(density).toBeLessThan(max!)
  })
})

describe('форми носа', () => {
  it('закінчуються заданим притупленням', () => {
    for (const shape of ['ogive', 'round', 'cone'] as const) {
      const [x, r] = bulletPoints({ ...bullet, nose: { ...bullet.nose, shape } }).at(-1)!
      expect(x).toBeCloseTo(30)
      expect(r).toBeCloseTo(1)
    }
  })

  it('оживал .30-06 має радіус близько 7 калібрів', () => {
    const b = get('30-06-springfield').bullet
    if (!('nose' in b)) throw new Error('Очікувалася видовжена куля')
    const drop = (b.diameter - b.nose.tipDiameter) / 2
    expect((b.nose.length ** 2 + drop ** 2) / (2 * drop) / b.diameter).toBeCloseTo(7, 0)
  })

  it('канавка найглибша з боку дна', () => {
    const points = bulletPoints({ ...bullet, grooves: [{ start: 2, length: 3, depth: 1 }] })
    expect(points.slice(0, 4)).toEqual([[0, 5], [2, 5], [2, 4], [5, 5]])
  })

  it('хвіст звужується до заданого діаметра', () => {
    const points = bulletPoints({ ...bullet, boatTail: { length: 4, endDiameter: 8 } })
    expect(points.slice(0, 2)).toEqual([[0, 4], [4, 5]])
  })
})

it('об’єм кулі збігається з формулою', () => {
  const points = bulletPoints(get('brown-bess').bullet)
  expect(volume(points) / ((Math.PI / 6) * 17.53 ** 3)).toBeCloseTo(1, 2)
})

it('дробовий набій ділиться на металеве дно й пластикову гільзу без розриву', () => {
  const [cap, tube] = buildProfile(calibers.find((c) => c.id === '12-gauge')!).parts
  expect([cap!.material, tube!.material]).toEqual(['brass', 'plastic'])
  expect(cap!.points.at(-1)).toEqual(tube!.points[0])
  expect(tube!.points[0]![0]).toBe(12)
})

it('найдовша ділянка гільзи лежить між проточкою та схилом', () => {
  const [shell] = buildProfile(get('5-56x45-nato')).parts
  const { x, diameter } = widestSpan(shell!.points)
  expect(x).toBeGreaterThan(10)
  expect(x).toBeLessThan(30)
  expect(diameter).toBeGreaterThan(8)
})
