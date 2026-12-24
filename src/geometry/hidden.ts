import type { Caliber, Shotshell } from '../data/schema'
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

/** Капсуль дробового набою (209), мм: діаметр з Wikipedia «Centerfire ammunition», глибина умовна. */
export const shotshellPrimer = { diameter: 5.31, depth: 7.5 }

/** Умовна товщина стінки пластикового стаканчика й місце під згином на кінці, мм. */
const CUP_WALL = 0.5
const FOLD = 2
/** Густина свинцю, г/мм³, і частка об'єму, яку займають насипані кульки. */
const LEAD = 0.0111
const PACKING = 0.6

/** Скільки приблизно дробинок у набої. */
export const pelletCount = ({ shot }: Shotshell): number =>
  shot.mass / ((Math.PI / 6) * shot.diameter ** 3 * LEAD)

export interface ShotshellParts {
  /** Радіус стовпчика дробу й пижа. */
  radius: number
  /** Межі вздовж осі: порох, пиж, дріб. Стовпчик дробу випливає з його маси, решта умовна. */
  powder: [number, number]
  wad: [number, number]
  shot: [number, number]
  /** Центри дробинок у перерізі, що проходить через вісь. */
  pellets: Point[]
}

export function shotshellParts(c: Shotshell): ShotshellParts {
  const radius = c.boreDiameter / 2 - CUP_WALL
  const end = c.case.profile.at(-1)![0] - FOLD
  const start = end - c.shot.mass / (LEAD * PACKING) / (Math.PI * radius ** 2)
  const wadStart = shotshellPrimer.depth + (start - shotshellPrimer.depth) / 3

  const d = c.shot.diameter
  const step = (d * Math.sqrt(3)) / 2
  const columns = Math.floor((end - start - d) / step) + 1
  const rows = Math.floor((2 * radius) / d)
  const pellets = Array.from({ length: columns }, (_, i) => {
    const n = rows - (i % 2)
    return Array.from({ length: n }, (_, j): Point => [
      start + d / 2 + i * step,
      (j - (n - 1) / 2) * d,
    ])
  }).flat()
  return { radius, powder: [shotshellPrimer.depth, wadStart], wad: [wadStart, start], shot: [start, end], pellets }
}
