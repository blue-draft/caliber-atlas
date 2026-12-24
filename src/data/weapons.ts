import { z } from 'zod'
import data from './weapons.json'

const photoSchema = z.strictObject({
  /** Файл у `src/assets/weapons`. */
  file: z.string().regex(/^[a-z0-9-]+\.(jpg|png|webp)$/),
  author: z.string().min(1),
  license: z.string().min(1),
  /** Сторінка файлу на Wikimedia Commons. */
  page: z.url({ protocol: /^https$/, hostname: /^commons\.wikimedia\.org$/ }),
})

/**
 * Ключ: назва зброї точно як у полі `weapons` записів.
 * `назва|id калібру`: фото тієї самої моделі саме під цей калібр.
 */
export const weaponPhotos = z.record(z.string(), photoSchema).parse(data)

const files = import.meta.glob<string>('../assets/weapons/*', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** Фото саме під цей калібр, а якщо його немає, загальне фото моделі. */
export function weaponPhoto(name: string, caliberId: string) {
  const photo = weaponPhotos[`${name}|${caliberId}`] ?? weaponPhotos[name]
  const src = photo && files[`../assets/weapons/${photo.file}`]
  return photo && src ? { ...photo, src } : undefined
}
