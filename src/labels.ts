import type { Caliber } from './data/schema'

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
}

/** «1722–1836», «1904 – дотепер»; «≈», якщо роки приблизні. */
export function serviceYears({ service, approximate }: Caliber): string {
  const years = service.to === null ? `${service.from} – дотепер` : `${service.from}–${service.to}`
  return approximate.includes('service') ? `≈ ${years}` : years
}
