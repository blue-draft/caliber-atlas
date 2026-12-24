import type { Caliber } from '../data/schema'
import { useLang } from '../i18n'

export const MAX_COMPARED = 4

/** Панель унизу екрана з калібрами, обраними для порівняння. */
export function CompareBar(props: {
  calibers: Caliber[]
  onRemove: (id: string) => void
  onClear: () => void
  onCompare: () => void
}) {
  const { calibers, onRemove, onClear, onCompare } = props
  const { lang, t } = useLang()
  return (
    <section className="compare-bar" aria-label={t.comparison}>
      <ul>
        {calibers.map((c) => (
          <li key={c.id}>
            {c.name[lang]}
            <button type="button" aria-label={t.remove(c.name[lang])} onClick={() => onRemove(c.id)}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      {calibers.length < 2 && <span>{t.addOneMore}</span>}
      <button type="button" className="button" onClick={onClear}>
        {t.clear}
      </button>
      <button type="button" className="button primary" disabled={calibers.length < 2} onClick={onCompare}>
        {t.compare(calibers.length)}
      </button>
    </section>
  )
}
