import { describe, expect, it } from 'vitest'
import { calibers } from './data'
import { caliberFacts, compareRows, localName, serviceYears } from './labels'
import { langs, type Lang } from './messages'

const facts = (id: string, lang: Lang = 'uk') =>
  Object.fromEntries(caliberFacts(calibers.find((c) => c.id === id)!, lang).map((f) => [f.label, f.value]))

describe('картка калібру', () => {
  it('набій має гільзу, але не калібр ствола', () => {
    const f = facts('357-magnum')
    expect(f['Маса кулі']).toBe('10,24 г (158 гранів)')
    expect(f['Довжина кулі']).toBe('≈ 17,6 мм')
    expect(f['Матеріал гільзи']).toBe('латунь')
    expect(f).not.toHaveProperty('Калібр ствола')
  })

  it('дробовий набій має дріб замість кулі', () => {
    const f = facts('12-gauge')
    expect(f['Маса дробу']).toBe('31,9 г (≈ 460 дробинок)')
    expect(f['Матеріал гільзи']).toBe('пластик')
    expect(f['Калібр ствола']).toBe('18,42 мм')
    expect(f).not.toHaveProperty('Маса кулі')
  })

  it('грани узгоджено з числом', () => {
    expect(facts('5-45x39')['Маса кулі']).toBe('3,43 г (53 грани)')
  })

  it('кругла куля має калібр ствола, але не довжину й гільзу', () => {
    const f = facts('brown-bess')
    expect(f['Калібр ствола']).toBe('19,05 мм')
    expect(f['Маса кулі']).toMatch(/^≈ 32 г/)
    expect(f).not.toHaveProperty('Довжина кулі')
    expect(f).not.toHaveProperty('Матеріал гільзи')
  })
})

describe('таблиця порівняння', () => {
  const pick = (...ids: string[]) => ids.map((id) => calibers.find((c) => c.id === id)!)
  const row = (ids: string[], label: string) =>
    compareRows(pick(...ids), 'uk').find((r) => r.label === label)?.values

  it('зберігає порядок калібрів і ставить «–», де даних не буває', () => {
    expect(row(['357-magnum', 'brown-bess'], 'Довжина гільзи')).toEqual(['32,77 мм', '–'])
    expect(row(['brown-bess', '357-magnum'], 'Діаметр кулі')).toEqual(['≈ 17,53 мм', '9,12 мм'])
  })

  it('не показує рядків, порожніх для всіх', () => {
    expect(row(['357-magnum', '9x19-parabellum'], 'Калібр ствола')).toBeUndefined()
  })
})

describe('англійська', () => {
  it('перекладає підписи, числа й одиниці', () => {
    const f = facts('357-magnum', 'en')
    expect(f['Bullet weight']).toBe('10.24 g (158 grains)')
    expect(f['Case material']).toBe('brass')
    expect(localName('АК-74', 'en')).toBe('AK-74')
    expect(localName('АК-74', 'uk')).toBe('АК-74')
    expect(serviceYears(calibers.find((c) => c.id === '9x19-parabellum')!, 'en')).toBe('1904 – present')
  })

  it.each(calibers)('$id не має кирилиці в англійських текстах', (c) => {
    const texts = [
      c.name.en,
      c.description.en,
      c.service.where.en,
      ...c.sources.flatMap((s) => s.note?.en ?? []),
      ...[...compareRows([c], 'en').flatMap((r) => [r.label, ...r.values])],
      ...caliberFacts(c, 'en').flatMap((f) => [f.label, f.value]),
    ]
    expect(texts.filter((text) => /[а-яіїєґ]/i.test(text))).toEqual([])
  })

  it('обидві мови мають однакові рядки картки', () => {
    const [uk, en] = langs.map((lang) => calibers.map((c) => caliberFacts(c, lang).map((f) => f.key)))
    expect(uk).toEqual(en)
  })
})
