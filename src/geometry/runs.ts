import type { Point } from './profile'

/** Злам, від якого поверхня має ребро, а не плавний перехід, рад. */
const CREASE = 0.2

/**
 * Замикає контур на осі й ділить його на плавні відрізки.
 * Кожен стає окремою поверхнею обертання, тож ребра в 3D лишаються гострими.
 */
export function smoothRuns(points: Point[]): Point[][] {
  const closed: Point[] = [[points[0]![0], 0], ...points, [points.at(-1)![0], 0]]
  const path = closed.filter((p, i) => {
    const before = closed[i - 1]
    return !before || Math.hypot(p[0] - before[0], p[1] - before[1]) > 1e-6
  })
  const runs: Point[][] = [[path[0]!]]
  path.slice(1).forEach((p, i) => {
    const before = path[i]!
    runs.at(-1)!.push(p)
    const after = path[i + 2]
    if (!after) return
    const turn =
      Math.atan2(after[1] - p[1], after[0] - p[0]) - Math.atan2(p[1] - before[1], p[0] - before[0])
    if (Math.abs(turn) > CREASE) runs.push([p])
  })
  return runs
}
