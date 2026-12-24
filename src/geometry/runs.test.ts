import { describe, expect, it } from 'vitest'
import { calibers } from '../data'
import { buildProfile, type Point } from './profile'
import { smoothRuns } from './runs'

it('циліндр має дно, стінку й верх', () => {
  const cylinder: Point[] = [
    [0, 5],
    [10, 5],
  ]
  expect(smoothRuns(cylinder)).toEqual([
    [[0, 0], [0, 5]],
    [[0, 5], [10, 5]],
    [[10, 5], [10, 0]],
  ])
})

describe.each(calibers)('поверхня $id', (c) => {
  it.each(buildProfile(c).parts)('$kind замкнена й без розривів', ({ points }) => {
    const runs = smoothRuns(points)
    expect(runs[0]![0]![1]).toBeCloseTo(0, 9)
    expect(runs.at(-1)!.at(-1)![1]).toBeCloseTo(0, 9)
    runs.slice(1).forEach((run, i) => expect(run[0]).toEqual(runs[i]!.at(-1)))
    expect(runs.every((run) => run.length >= 2)).toBe(true)
  })
})
