import type { BulletCaliber, Caliber } from './data/schema'
import { pelletCount } from './geometry/hidden'

export const epochLabels: Record<Caliber['epoch'], { name: string; years: string }> = {
  flintlock: { name: 'Кремнієва зброя', years: 'XVII – поч. XIX ст.' },
  percussion: { name: 'Капсульна зброя', years: '1840–1860-ті' },
  'early-metallic': { name: 'Перші гільзи', years: '1850–1880-ті' },
  smokeless: { name: 'Бездимний порох', years: '1886–1930-ті' },
  modern: { name: 'Сучасні', years: 'від 1940-х' },
}

export const typeLabels: Record<Caliber['type'], string> = {
  'round-ball': 'кругла куля',
  minie: 'куля типу Міньє',
  cartridge: 'унітарний набій',
  shotshell: 'дробовий набій',
}

/** «1722–1836», «1904 – дотепер»; «≈», якщо роки приблизні. */
export function serviceYears({ service, approximate }: Caliber): string {
  const years = service.to === null ? `${service.from} – дотепер` : `${service.from}–${service.to}`
  return approximate.includes('service') ? `≈ ${years}` : years
}

export const bulletMaterialLabels: Record<BulletCaliber['bullet']['material'], string> = {
  lead: 'свинець',
  brass: 'латунь',
  'copper-jacketed': 'оболонка з мідного сплаву',
  'cupronickel-jacketed': 'мельхіорова оболонка',
  'bimetal-jacketed': 'сталева оболонка, вкрита томпаком',
}

export const caseMaterialLabels: Record<
  Extract<Caliber, { type: 'cartridge' | 'shotshell' }>['case']['material'],
  string
> = { brass: 'латунь', copper: 'мідь', steel: 'сталь', plastic: 'пластик' }

export const approximateLabels: Record<Caliber['approximate'][number], string> = {
  year: 'рік появи',
  service: 'роки використання',
  boreDiameter: 'калібр ствола',
  overallLength: 'довжина набою',
  'case.profile': 'розміри гільзи',
  'case.cap': 'висота металевого дна',
  'bullet.diameter': 'діаметр кулі',
  'bullet.length': 'довжина кулі',
  'bullet.mass': 'маса кулі',
  'bullet.nose': 'форма носа кулі',
  'bullet.grooves': 'канавки кулі',
  'bullet.boatTail': 'звужений хвіст кулі',
}

const GRAMS_PER_GRAIN = 0.06479891
const plural = new Intl.PluralRules('uk')

/** Маса в гранах: «53 грани», «158 гранів». */
function grains(grams: number): string {
  const n = Math.round(grams / GRAMS_PER_GRAIN)
  const word = { one: 'гран', few: 'грани' }[plural.select(n) as string] ?? 'гранів'
  return `${n} ${word}`
}

export const formatNumber = (n: number) => n.toLocaleString('uk', { maximumFractionDigits: 2 })

export interface Fact {
  label: string
  value: string
}

/** Рядки картки калібру; «≈» стоїть біля приблизних значень. */
export function caliberFacts(c: Caliber): Fact[] {
  const approx = (field: Caliber['approximate'][number]) => (c.approximate.includes(field) ? '≈ ' : '')
  const facts: Fact[] = [{ label: 'Рік появи', value: `${approx('year')}${c.year}` }]
  if (c.type === 'shotshell') {
    const count = Math.round(pelletCount(c) / 10) * 10
    facts.push(
      { label: 'Маса дробу', value: `${formatNumber(c.shot.mass)} г (≈ ${count} дробинок)` },
      { label: 'Діаметр дробинки', value: `${formatNumber(c.shot.diameter)} мм` },
      { label: 'Матеріал дробу', value: bulletMaterialLabels[c.shot.material] },
    )
  } else {
    const { bullet } = c
    facts.push({
      label: 'Маса кулі',
      value: `${approx('bullet.mass')}${formatNumber(bullet.mass)} г (${grains(bullet.mass)})`,
    })
    if ('length' in bullet) {
      facts.push({
        label: 'Довжина кулі',
        value: `${approx('bullet.length')}${formatNumber(bullet.length)} мм`,
      })
    }
    facts.push({ label: 'Матеріал кулі', value: bulletMaterialLabels[bullet.material] })
  }
  if (c.type === 'cartridge' || c.type === 'shotshell') {
    facts.push({ label: 'Матеріал гільзи', value: caseMaterialLabels[c.case.material] })
  }
  if (c.type !== 'cartridge') {
    facts.push({
      label: 'Калібр ствола',
      value: `${approx('boreDiameter')}${formatNumber(c.boreDiameter)} мм`,
    })
  }
  facts.push({ label: 'Зброя', value: c.weapons.join(', ') })
  if (c.aliases.length > 0) facts.push({ label: 'Інші назви', value: c.aliases.join(', ') })
  return facts
}

/** Рядки таблиці порівняння: значення в порядку калібрів, «–» там, де даних не буває. */
export function compareRows(calibers: Caliber[]): { label: string; values: string[] }[] {
  const columns = calibers.map((c) => {
    const approx = (field: Caliber['approximate'][number]) =>
      c.approximate.includes(field) ? '≈ ' : ''
    const facts: Fact[] = [
      { label: 'Тип', value: typeLabels[c.type] },
      { label: 'Використання', value: `${serviceYears(c)}, ${c.service.where.uk}` },
    ]
    if (c.type === 'shotshell') {
      facts.push({
        label: 'Довжина набою',
        value: `${approx('case.profile')}${formatNumber(c.case.profile.at(-1)![0])} мм`,
      })
    } else {
      facts.push({
        label: 'Діаметр кулі',
        value: `${approx('bullet.diameter')}${formatNumber(c.bullet.diameter)} мм`,
      })
    }
    if (c.type === 'cartridge') {
      const caseLength = c.case.profile.at(-1)![0]
      facts.push(
        { label: 'Довжина гільзи', value: `${approx('case.profile')}${formatNumber(caseLength)} мм` },
        {
          label: 'Довжина набою',
          value: `${approx('overallLength')}${formatNumber(c.overallLength)} мм`,
        },
      )
    }
    return new Map([...facts, ...caliberFacts(c)].map((f) => [f.label, f.value]))
  })
  const order = [
    'Тип',
    'Рік появи',
    'Використання',
    'Калібр ствола',
    'Діаметр кулі',
    'Довжина кулі',
    'Маса кулі',
    'Діаметр дробинки',
    'Маса дробу',
    'Довжина гільзи',
    'Довжина набою',
    'Матеріал кулі',
    'Матеріал дробу',
    'Матеріал гільзи',
    'Зброя',
  ]
  return order
    .filter((label) => columns.some((column) => column.has(label)))
    .map((label) => ({ label, values: columns.map((column) => column.get(label) ?? '–') }))
}
