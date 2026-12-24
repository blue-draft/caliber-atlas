import { expect, test } from 'vitest'
import { calibers } from '../data'
import { envelope } from './envelope'
import { buildProfile } from './profile'

test.each(calibers.map((c) => [c.id, c] as const))('%s: контур збігається з профілем', (_, c) => {
  const profile = buildProfile(c)
  const samples = envelope(profile, 600)
  expect(samples).toHaveLength(600)
  expect(samples[0]!.x).toBeCloseTo(-profile.length / 2)
  expect(samples.at(-1)!.x).toBeCloseTo(profile.length / 2)
  const widest = 2 * Math.max(...samples.map((s) => s.r))
  expect(widest).toBeLessThanOrEqual(profile.maxDiameter + 1e-6)
  expect(widest).toBeGreaterThan(profile.maxDiameter * 0.97)
  expect(new Set(samples.map((s) => s.material))).toEqual(
    new Set(profile.parts.map((p) => p.material)),
  )
})
