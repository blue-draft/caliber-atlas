import type { Caliber } from '../data/schema'

export const MAX_COMPARED = 4

/** Панель унизу екрана з калібрами, обраними для порівняння. */
export function CompareBar(props: {
  calibers: Caliber[]
  onRemove: (id: string) => void
  onClear: () => void
  onCompare: () => void
}) {
  const { calibers, onRemove, onClear, onCompare } = props
  return (
    <section className="compare-bar" aria-label="Порівняння">
      <ul>
        {calibers.map((c) => (
          <li key={c.id}>
            {c.name.uk}
            <button type="button" aria-label={`Прибрати ${c.name.uk}`} onClick={() => onRemove(c.id)}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      {calibers.length < 2 && <span>Додайте ще один калібр</span>}
      <button type="button" className="button" onClick={onClear}>
        Очистити
      </button>
      <button type="button" className="button primary" disabled={calibers.length < 2} onClick={onCompare}>
        Порівняти ({calibers.length})
      </button>
    </section>
  )
}
