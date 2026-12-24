import { describe, expect, it } from 'vitest'
import { calibers } from '../data'
import { hiddenParts, pelletCount, shotshellParts } from './hidden'

const cartridges = calibers.filter((c) => c.type === 'cartridge')

describe.each(cartridges)('у гільзі $id', (c) => {
  const { primer, bullet } = hiddenParts(c)
  const base = bullet[0]![0]
  const mouth = c.case.profile.at(-1)![0]

  it('куля сидить у гільзі, а між нею і капсулем є місце', () => {
    expect(base).toBeLessThan(mouth)
    expect(base).toBeGreaterThan((primer?.depth ?? 0) + 2)
  })

  it('капсуль вужчий за дно гільзи', () => {
    if (primer) expect(primer.diameter).toBeLessThan(c.case.profile[0]![1])
  })
})

describe.each(calibers.filter((c) => c.type === 'shotshell'))('у дробовому набої $id', (c) => {
  const { radius, powder, wad, shot, pellets } = shotshellParts(c)
  const length = c.case.profile.at(-1)![0]

  it('порох, пиж і дріб ідуть по черзі й уміщаються', () => {
    const edges = [...powder, ...wad, ...shot]
    expect(edges).toEqual([...edges].sort((a, b) => a - b))
    expect(wad[1] - wad[0]).toBeGreaterThan(5)
    expect(shot[1]).toBeLessThan(length)
    expect(2 * radius).toBeLessThan(c.boreDiameter)
  })

  it('дробинки не виходять за стовпчик', () => {
    const r = c.shot.diameter / 2
    for (const [x, y] of pellets) {
      expect(Math.abs(y) + r).toBeLessThanOrEqual(radius + 1e-9)
      expect(x - r).toBeGreaterThanOrEqual(shot[0] - 1e-9)
      expect(x + r).toBeLessThanOrEqual(shot[1] + 1e-9)
    }
  })

  it('кількість дробинок збігається з таблицею SAAMI', () => {
    // Дробинок на унцію: № 8 (2,29 мм) 407, № 7½ (2,41 мм) 346; 2 % сурми.
    const perOunce = { 2.29: 407, 2.41: 346 }[c.shot.diameter]!
    expect(pelletCount(c) / ((c.shot.mass / 28.35) * perOunce)).toBeCloseTo(1, 1)
  })
})
