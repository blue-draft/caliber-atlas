import { describe, expect, it } from 'vitest'
import { calibers } from './index'
import { caliberSchema, type Caliber } from './schema'

const get = (id: string): Caliber => structuredClone(calibers.find((c) => c.id === id)!)
const cartridge = () => {
  const c = get('30-06-springfield')
  if (c.type !== 'cartridge') throw new Error('Очікувався унітарний набій')
  return c
}
/** Шляхи полів, на які скаржиться схема. */
const issues = (value: unknown) =>
  caliberSchema.safeParse(value).error?.issues.map((i) => i.path.join('.')) ?? []

describe('записи', () => {
  it('усі записи проходять валідацію', () => {
    expect(calibers.map((c) => c.id)).toEqual([
      'long-rifle',
      'charleville',
      'brown-bess',
      'enfield-1853',
      'springfield-1861',
      '22-short',
      '44-henry',
      '12-gauge',
      '20-gauge',
      '45-colt',
      '45-70-government',
      '410-bore',
      '8mm-lebel',
      '22-long-rifle',
      '303-british',
      '7-62x54r',
      '6-5x55-swedish',
      '30-30-winchester',
      '38-special',
      '32-acp',
      '9x19-parabellum',
      '7-92x57-mauser',
      '45-acp',
      '25-acp',
      '30-06-springfield',
      '380-acp',
      '50-bmg',
      '7-62x25-tokarev',
      '12-7x108',
      '357-magnum',
      '14-5x114',
      '30-carbine',
      '7-92x33-kurz',
      '7-62x39',
      '9x18-makarov',
      '7-62x51-nato',
      '243-winchester',
      '44-magnum',
      '300-winchester-magnum',
      '5-45x39',
      '5-56x45-nato',
      '10mm-auto',
      '9x39',
      '50-ae',
      '338-lapua-magnum',
      '40-sw',
      '5-7x28',
      '4-6x30',
      '408-cheytac',
      '6-5-creedmoor',
      '300-aac-blackout',
    ])
  })

  it('id унікальні й збігаються з назвами файлів', () => {
    const names = Object.keys(import.meta.glob('./calibers/*.json')).map((p) =>
      p.replace(/^.*\/(.+)\.json$/, '$1'),
    )
    expect(calibers.map((c) => c.id).sort()).toEqual(names.sort())
  })

  it('маса круглої кулі відповідає свинцю', () => {
    for (const c of calibers.filter((c) => c.type === 'round-ball')) {
      const grams = (Math.PI / 6) * c.bullet.diameter ** 3 * 0.01134
      expect(Math.abs(c.bullet.mass / grams - 1)).toBeLessThan(0.05)
    }
  })
})

describe('схема відхиляє', () => {
  it('запис без джерела', () => {
    const { sources: _, ...missing } = cartridge()
    expect(issues(missing)).toEqual(['sources'])
    expect(issues({ ...cartridge(), sources: [] })).toEqual(['sources'])
  })

  it('джерело без коректного посилання', () => {
    expect(issues({ ...cartridge(), sources: [{ title: 'Книга', url: 'немає' }] })).toEqual([
      'sources.0.url',
    ])
  })

  it('набій без гільзи та круглу кулю з гільзою', () => {
    const { case: caseData, ...noCase } = cartridge()
    expect(issues(noCase)).toEqual(['case'])
    expect(caliberSchema.safeParse({ ...get('brown-bess'), case: caseData }).success).toBe(false)
  })

  it('профіль гільзи з точками не по порядку', () => {
    const c = cartridge()
    c.case.profile.splice(1, 0, [20, 11])
    expect(issues(c)).toContain('case.profile')
  })

  it('кулю, що не сидить у гільзі', () => {
    const c = cartridge()
    c.bullet.length = 20
    expect(issues(c)).toEqual(['bullet.length'])
  })

  it('кулю, ширшу за дульце', () => {
    const c = cartridge()
    c.bullet.diameter = 9
    expect(issues(c)).toEqual(['case.profile'])
  })

  it('канавки, що перетинаються або заходять на ніс', () => {
    for (const start of [3, 9]) {
      const c = get('springfield-1861')
      if (c.type !== 'minie' || !('length' in c.bullet)) throw new Error('Очікувалася видовжена куля')
      c.bullet.grooves![start === 3 ? 1 : 2]!.start = start
      expect(issues(c)).toEqual(['bullet.grooves'])
    }
  })

  it('службу, що почалася до появи або закінчилася до початку', () => {
    const c = cartridge()
    expect(issues({ ...c, service: { ...c.service, from: c.year - 1 } })).toEqual(['service.from'])
    expect(issues({ ...c, service: { ...c.service, to: c.service.from - 1 } })).toEqual(['service'])
  })

  it('дробовий набій із дном, довшим за гільзу, або з кулею', () => {
    const c = get('12-gauge')
    if (c.type !== 'shotshell') throw new Error('Очікувався дробовий набій')
    expect(issues({ ...c, case: { ...c.case, cap: { ...c.case.cap, height: 70 } } })).toEqual(['case.cap'])
    expect(issues({ ...c, boreDiameter: 21 })).toEqual(['boreDiameter'])
    expect(caliberSchema.safeParse({ ...c, bullet: cartridge().bullet }).success).toBe(false)
  })

  it('дульнозарядну кулю, більшу за канал ствола', () => {
    const c = get('brown-bess')
    if (c.type !== 'round-ball') throw new Error('Очікувалася кругла куля')
    c.bullet.diameter = 19.5
    expect(issues(c)).toEqual(['bullet.diameter'])
  })
})
