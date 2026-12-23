import { caliberSchema, type Caliber } from './schema'

const files = import.meta.glob('./calibers/*.json', { eager: true, import: 'default' })

/** Усі записи, перевірені схемою, у хронологічному порядку. */
export const calibers: Caliber[] = Object.entries(files)
  .map(([path, raw]) => {
    const result = caliberSchema.safeParse(raw)
    if (!result.success) throw new Error(`${path}: ${result.error.message}`)
    return result.data
  })
  .sort((a, b) => a.year - b.year)
