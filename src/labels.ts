import type { Caliber } from './data/schema'
import names from './data/names-en.json'
import { pelletCount } from './geometry/hidden'
import { messages, type FactKey, type Lang } from './messages'

/** Назва зброї або інша назва набою обраною мовою; латиниця однакова для обох. */
export const localName = (name: string, lang: Lang): string =>
  lang === 'uk' ? name : ((names as Record<string, string>)[name] ?? name)

/** «1722–1836», «1904 – дотепер»; «≈», якщо роки приблизні. */
export function serviceYears({ service, approximate }: Caliber, lang: Lang): string {
  const years =
    service.to === null
      ? `${service.from} – ${messages[lang].present}`
      : `${service.from}–${service.to}`
  return approximate.includes('service') ? `≈ ${years}` : years
}

const GRAMS_PER_GRAIN = 0.06479891

export const formatNumber = (n: number, lang: Lang) =>
  n.toLocaleString(lang, { maximumFractionDigits: 2 })

export interface Fact {
  key: FactKey
  label: string
  value: string
}

type Values = [FactKey, string][]

const toFacts = (values: Values, lang: Lang): Fact[] =>
  values.map(([key, value]) => ({ key, label: messages[lang].facts[key], value }))

const approxOf = (c: Caliber) => (field: Caliber['approximate'][number]) =>
  c.approximate.includes(field) ? '≈ ' : ''

function cardValues(c: Caliber, lang: Lang): Values {
  const t = messages[lang]
  const approx = approxOf(c)
  const mm = (n: number) => `${formatNumber(n, lang)} ${t.mm}`
  const grams = (n: number) => `${formatNumber(n, lang)} ${t.grams}`

  const values: Values = [['year', `${approx('year')}${c.year}`]]
  if (c.type === 'shotshell') {
    const count = Math.round(pelletCount(c) / 10) * 10
    values.push(
      ['shotMass', `${grams(c.shot.mass)} (${t.pellets(count)})`],
      ['pelletDiameter', mm(c.shot.diameter)],
      ['shotMaterial', t.bulletMaterials[c.shot.material]],
    )
  } else {
    const { bullet } = c
    const weight = `${grams(bullet.mass)} (${t.grains(Math.round(bullet.mass / GRAMS_PER_GRAIN))})`
    values.push(['bulletMass', approx('bullet.mass') + weight])
    if ('length' in bullet)
      values.push(['bulletLength', approx('bullet.length') + mm(bullet.length)])
    values.push(['bulletMaterial', t.bulletMaterials[bullet.material]])
  }
  if (c.type === 'cartridge' || c.type === 'shotshell')
    values.push(['caseMaterial', t.caseMaterials[c.case.material]])
  if (c.type !== 'cartridge') values.push(['bore', approx('boreDiameter') + mm(c.boreDiameter)])
  const list = (items: string[]) => items.map((name) => localName(name, lang)).join(', ')
  values.push(['weapons', list(c.weapons)])
  if (c.aliases.length > 0) values.push(['aliases', list(c.aliases)])
  return values
}

/** Рядки картки калібру; «≈» стоїть біля приблизних значень. */
export const caliberFacts = (c: Caliber, lang: Lang): Fact[] => toFacts(cardValues(c, lang), lang)

const compareOrder: FactKey[] = [
  'type',
  'year',
  'service',
  'bore',
  'bulletDiameter',
  'bulletLength',
  'bulletMass',
  'pelletDiameter',
  'shotMass',
  'caseLength',
  'overallLength',
  'bulletMaterial',
  'shotMaterial',
  'caseMaterial',
  'weapons',
]

/** Рядки таблиці порівняння: значення в порядку калібрів, «–» там, де даних не буває. */
export function compareRows(
  calibers: Caliber[],
  lang: Lang,
): { key: FactKey; label: string; values: string[] }[] {
  const t = messages[lang]
  const columns = calibers.map((c) => {
    const approx = approxOf(c)
    const mm = (n: number) => `${formatNumber(n, lang)} ${t.mm}`
    const values: Values = [
      ['type', t.types[c.type]],
      ['service', `${serviceYears(c, lang)}, ${c.service.where[lang]}`],
    ]
    if (c.type === 'shotshell')
      values.push(['overallLength', approx('case.profile') + mm(c.case.profile.at(-1)![0])])
    else values.push(['bulletDiameter', approx('bullet.diameter') + mm(c.bullet.diameter)])
    if (c.type === 'cartridge') {
      values.push(
        ['caseLength', approx('case.profile') + mm(c.case.profile.at(-1)![0])],
        ['overallLength', approx('overallLength') + mm(c.overallLength)],
      )
    }
    return new Map([...values, ...cardValues(c, lang)])
  })
  return compareOrder
    .filter((key) => columns.some((column) => column.has(key)))
    .map((key) => ({
      key,
      label: t.facts[key],
      values: columns.map((column) => column.get(key) ?? '–'),
    }))
}
