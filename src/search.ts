import type { Caliber } from './data/schema'

/** Зводить різні написання до одного: «7,62×39 мм» і «7.62x39mm» мають збігатися. */
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[×х*]/g, 'x')
    .replace(/,/g, '.')
    .replace(/мм/g, 'mm')
    .replace(/é/g, 'e')
    .replace(/[\s-]/g, '')

/** Кожне слово запиту має знайтися в якомусь полі. */
export function searchCalibers(calibers: Caliber[], query: string): Caliber[] {
  const words = query.split(/\s+/).map(normalize)
  return calibers.filter((c) => {
    const fields = [
      c.name.uk,
      c.name.en ?? '',
      c.nominalCaliber,
      String(c.year),
      c.service.where.uk,
      ...c.aliases,
      ...c.weapons,
    ].map(normalize)
    return words.every((word) => fields.some((field) => field.includes(word)))
  })
}
