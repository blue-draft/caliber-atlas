import { describe, expect, it } from 'vitest'
import { calibers } from '../data'
import { hiddenParts } from './hidden'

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
