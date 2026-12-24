import type { Point, Profile, ProfilePart } from './profile'

export interface Sample {
  x: number
  r: number
  material: string
}

/** Радіус контуру на відстані x від дна. */
export const radiusAt = (points: Point[], x: number) => {
  const i = points.findIndex((p) => p[0] >= x)
  if (i <= 0) return points[Math.max(i, 0)]![1]
  const [x0, r0] = points[i - 1]!
  const [x1, r1] = points[i]!
  return x1 === x0 ? r1 : r0 + ((r1 - r0) * (x - x0)) / (x1 - x0)
}

const covers = ({ points }: ProfilePart, x: number) =>
  x >= points[0]![0] - 1e-6 && x <= points.at(-1)![0] + 1e-6

/**
 * Зовнішній контур у сталій кількості точок, центр у нулі: так один виріб можна плавно
 * перетворити на інший. Біля кінців точки густіші, бо там найбільша кривина.
 */
export function envelope(profile: Profile, count: number): Sample[] {
  const { length, parts } = profile
  return Array.from({ length: count }, (_, i) => {
    const x = (length * (1 - Math.cos((i / (count - 1)) * Math.PI))) / 2
    const best = parts
      .filter((part) => covers(part, x))
      .map((part) => ({ r: radiusAt(part.points, x), material: part.material }))
      .reduce((a, b) => (b.r > a.r ? b : a))
    return { x: x - length / 2, ...best }
  })
}
