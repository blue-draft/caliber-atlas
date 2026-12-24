import type { Caliber } from '../data/schema'
import { bulletPoints, type Point } from './profile'

type Cartridge = Extract<Caliber, { type: 'cartridge' }>

/**
 * Розміри капсулів, мм. Діаметри small, large і bmg: Wikipedia «Centerfire ammunition»;
 * berdan: 5.5 і 6.45, поширені розміри з обговорень колекціонерів. Глибина умовна.
 */
const primers = {
  small: { diameter: 4.45, depth: 3 },
  large: { diameter: 5.33, depth: 3.2 },
  bmg: { diameter: 8, depth: 5 },
  'berdan-5.5': { diameter: 5.5, depth: 2.8 },
  'berdan-6.45': { diameter: 6.45, depth: 2.8 },
}

export interface HiddenParts {
  /** null: кільцеве запалення, окремого капсуля немає. */
  primer: { diameter: number; depth: number } | null
  /** Контур кулі від її дна до дульця гільзи. */
  bullet: Point[]
}

/** Те, що сховано в гільзі: положення кулі випливає з розмірів, капсуль схематичний. */
export function hiddenParts({ bullet, case: shell, overallLength }: Cartridge): HiddenParts {
  const whole = bulletPoints(bullet)
  const offset = overallLength - whole.at(-1)![0]
  const mouth = shell.profile.at(-1)![0]
  const inside = whole.map(([x, r]): Point => [x + offset, r]).filter(([x]) => x < mouth)
  return {
    primer: shell.primer === 'rimfire' ? null : primers[shell.primer],
    bullet: [...inside, [mouth, inside.at(-1)![1]]],
  }
}
