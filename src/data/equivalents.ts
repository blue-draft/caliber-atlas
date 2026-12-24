import type { Caliber } from './schema'

export interface Equivalent {
  /** Калібр у дюймах, як його пишуть у назвах. */
  inch: string
  /** Звична метрична назва; null, якщо її немає. */
  metric: string | null
  /** Значення `nominalCaliber`, які належать до цього рядка. */
  nominals: string[]
  note?: string
}

const BORE = 'калібр ствола, куля менша'

export const equivalents: Equivalent[] = [
  { inch: '.22', metric: '5,56 мм; 5,45 мм', nominals: ['.22', '5.56 mm', '5.45 mm'] },
  { inch: '.25', metric: '6,35 мм', nominals: [] },
  { inch: '.30', metric: '7,62 мм', nominals: ['.30', '7.62 mm'] },
  { inch: '.32', metric: '7,65 мм', nominals: [] },
  { inch: '.315', metric: '8 мм', nominals: ['8 mm'] },
  { inch: '.338', metric: '8,6 мм', nominals: ['.338'] },
  { inch: '.357', metric: '9 мм', nominals: ['.357', '9 mm'] },
  { inch: '.38', metric: '9 мм', nominals: ['.380'], note: 'у .38 Special куля насправді .357' },
  { inch: '.40', metric: '10 мм', nominals: ['.40'] },
  { inch: '.410', metric: '10,4 мм', nominals: ['.410'], note: 'дробовий, калібр ствола' },
  { inch: '.44', metric: '11 мм', nominals: ['.44'] },
  { inch: '.45', metric: '11,43 мм', nominals: ['.45'] },
  { inch: '.50', metric: '12,7 мм', nominals: ['.50', '12.7 mm'] },
  { inch: '.57', metric: '14,5 мм', nominals: ['14.5 mm'], note: 'у дюймах так не називають' },
  { inch: '.577', metric: null, nominals: ['.577'], note: BORE },
  { inch: '.58', metric: null, nominals: ['.58'], note: BORE },
  { inch: '.69', metric: null, nominals: ['.69'], note: BORE },
  {
    inch: '.729',
    metric: '18,5 мм',
    nominals: ['12 gauge'],
    note: '12 калібр: дробовий, калібр ствола',
  },
  { inch: '.75', metric: null, nominals: ['.75'], note: BORE },
].sort((a, b) => Number(a.inch) - Number(b.inch))

/** Точний перерахунок: 1 дюйм = 25,4 мм. */
export const inchToMm = (inch: string): number => Number(inch) * 25.4

export const calibersOf = (row: Equivalent, calibers: readonly Caliber[]): Caliber[] =>
  calibers.filter((c) => row.nominals.includes(c.nominalCaliber))
