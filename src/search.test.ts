import { describe, expect, it } from 'vitest'
import { calibers } from './data'
import { searchCalibers } from './search'

const ids = (query: string) => searchCalibers(calibers, query).map((c) => c.id)

describe('пошук', () => {
  it('порожній запит показує всі', () => {
    expect(ids('')).toHaveLength(calibers.length)
    expect(ids('   ')).toHaveLength(calibers.length)
  })

  it.each(['9x19', '9×19 мм', '9х19', '9 mm luger', 'LUGER p08'])('знаходить 9×19 за «%s»', (query) => {
    expect(ids(query)).toEqual(['9x19-parabellum'])
  })

  it('шукає за українською назвою, зброєю, роком і місцем', () => {
    expect(ids('міньє')).toEqual(['springfield-1861'])
    expect(ids('garand')).toEqual(['30-06-springfield'])
    expect(ids('1873')).toEqual(['45-70-government'])
    expect(ids('британська')).toEqual(['brown-bess', 'enfield-1853'])
  })

  it('нічого не повертає, якщо одне зі слів не знайдено', () => {
    expect(ids('garand zzz')).toEqual([])
  })
})
