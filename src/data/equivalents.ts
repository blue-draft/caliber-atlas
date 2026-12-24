import type { Lang } from '../messages'
import type { Caliber } from './schema'

export interface Equivalent {
  /** Калібр у дюймах, як його пишуть у назвах. */
  inch: string
  /** Звична метрична назва; null, якщо її немає. */
  metric: string | null
  /** Значення `nominalCaliber`, які належать до цього рядка. */
  nominals: string[]
  note?: Record<Lang, string>
}

const BORE = {
  uk: 'калібр ствола, куля менша',
  en: 'bore diameter, the ball is smaller',
}

export const equivalents: Equivalent[] = [
  { inch: '.22', metric: '5,56 мм; 5,45 мм', nominals: ['.22', '5.56 mm', '5.45 mm', '5.7 mm'] },
  { inch: '.18', metric: '4,6 мм', nominals: ['4.6 mm'], note: { uk: 'у дюймах так не називають', en: 'not used as an inch name' } },
  { inch: '.243', metric: '6 мм', nominals: ['.243'] },
  { inch: '.264', metric: '6,5 мм', nominals: ['6.5 mm'] },
  { inch: '.25', metric: '6,35 мм', nominals: ['.25'] },
  { inch: '.30', metric: '7,62 мм', nominals: ['.30', '7.62 mm'] },
  { inch: '.303', metric: '7,7 мм', nominals: ['.303'] },
  { inch: '.32', metric: '7,65 мм', nominals: ['.32'] },
  { inch: '.323', metric: '7,92 мм', nominals: ['7.92 mm'], note: { uk: 'за діаметром кулі', en: 'by bullet diameter' } },
  { inch: '.408', metric: '10,36 мм', nominals: ['.408'] },
  { inch: '.615', metric: '15,6 мм', nominals: ['20 gauge'], note: { uk: '20 калібр: дробовий, калібр ствола', en: '20 gauge: shotshell, bore diameter' } },
  { inch: '.315', metric: '8 мм', nominals: ['8 mm'] },
  { inch: '.338', metric: '8,6 мм', nominals: ['.338'] },
  { inch: '.357', metric: '9 мм', nominals: ['.357', '9 mm'] },
  { inch: '.38', metric: '9 мм', nominals: ['.38', '.380'], note: { uk: 'у .38 Special куля насправді .357', en: 'the .38 Special bullet is really .357' } },
  { inch: '.40', metric: '10 мм', nominals: ['.40', '10 mm'] },
  { inch: '.410', metric: '10,4 мм', nominals: ['.410'], note: { uk: 'дробовий, калібр ствола', en: 'shotshell, bore diameter' } },
  { inch: '.44', metric: '11 мм', nominals: ['.44'] },
  { inch: '.45', metric: '11,43 мм', nominals: ['.45'] },
  { inch: '.50', metric: '12,7 мм', nominals: ['.50', '12.7 mm'] },
  { inch: '.57', metric: '14,5 мм', nominals: ['14.5 mm'], note: { uk: 'у дюймах так не називають', en: 'not used as an inch name' } },
  { inch: '.577', metric: null, nominals: ['.577'], note: BORE },
  { inch: '.58', metric: null, nominals: ['.58'], note: BORE },
  { inch: '.69', metric: null, nominals: ['.69'], note: BORE },
  {
    inch: '.729',
    metric: '18,5 мм',
    nominals: ['12 gauge'],
    note: { uk: '12 калібр: дробовий, калібр ствола', en: '12 gauge: shotshell, bore diameter' },
  },
  { inch: '.75', metric: null, nominals: ['.75'], note: BORE },
].sort((a, b) => Number(a.inch) - Number(b.inch))

/** Точний перерахунок: 1 дюйм = 25,4 мм. */
export const inchToMm = (inch: string): number => Number(inch) * 25.4

export const calibersOf = (row: Equivalent, calibers: readonly Caliber[]): Caliber[] =>
  calibers.filter((c) => row.nominals.includes(c.nominalCaliber))
