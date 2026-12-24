import { z } from 'zod'
import data from './ukraine.json'

const schema = z.strictObject({
  /** id набоїв, які зараз використовує українська армія. */
  calibers: z.array(z.string()),
  /** Ключ: назва зброї точно як у полі `weapons` записів. */
  weapons: z.record(
    z.string(),
    z.strictObject({
      /** `made`: зроблено в Україні; `used`: іноземна, але є в українських військових. */
      status: z.enum(['made', 'used']),
      source: z.url({ protocol: /^https$/ }),
    }),
  ),
})

export const ukraine = schema.parse(data)

export type UkraineStatus = z.infer<typeof schema>['weapons'][string]['status']

export const usedByUkraine = (caliberId: string): boolean => ukraine.calibers.includes(caliberId)

/** Зброя з позначкою (спершу українська) та решта; порядок усередині груп зберігається. */
export function splitWeapons(names: string[]): { marked: string[]; rest: string[] } {
  const withStatus = (status?: UkraineStatus) =>
    names.filter((name) => ukraine.weapons[name]?.status === status)
  return { marked: [...withStatus('made'), ...withStatus('used')], rest: withStatus() }
}
