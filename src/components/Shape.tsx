import type { Point, Profile } from '../geometry/profile'

/** Замкнений симетричний контур. */
const outline = (points: Point[]) =>
  [...points, ...points.toReversed().map(([x, r]): Point => [x, -r])]
    .map(([x, y]) => `${x},${y}`)
    .join(' ')

/** Точки, де контур ламається: на кресленні там видно ребро. */
function edges(points: Point[]): Point[] {
  return points.filter((p, i) => {
    const before = points[i - 1]
    const after = points[i + 1]
    if (!before || !after) return false
    const turn =
      Math.atan2(after[1] - p[1], after[0] - p[0]) - Math.atan2(p[1] - before[1], p[0] - before[0])
    return Math.abs(turn) > 0.14
  })
}

/** Виріб у мм: вісь уздовж x, дно в нулі. `noseStart`: де починається ніс кулі. */
export function Shape({ profile, noseStart }: { profile: Profile; noseStart: number }) {
  return profile.parts.map((part) => (
    <g key={part.kind} className={`part ${part.material}`}>
      <polygon points={outline(part.points)} />
      {edges(part.points)
        // На носі кулі злами лише від наближення кривої відрізками.
        .filter(([x]) => part.kind === 'case' || x <= noseStart)
        .map(([x, r], i) => (
          <line key={i} x1={x} x2={x} y1={-r} y2={r} />
        ))}
    </g>
  ))
}
