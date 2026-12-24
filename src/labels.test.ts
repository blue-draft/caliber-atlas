import { describe, expect, it } from 'vitest'
import { calibers } from './data'
import { caliberFacts } from './labels'

const facts = (id: string) =>
  Object.fromEntries(caliberFacts(calibers.find((c) => c.id === id)!).map((f) => [f.label, f.value]))

describe('картка калібру', () => {
  it('набій має гільзу, але не калібр ствола', () => {
    const f = facts('357-magnum')
    expect(f['Маса кулі']).toBe('10,24 г (158 гранів)')
    expect(f['Довжина кулі']).toBe('≈ 17,6 мм')
    expect(f['Матеріал гільзи']).toBe('латунь')
    expect(f).not.toHaveProperty('Калібр ствола')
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
