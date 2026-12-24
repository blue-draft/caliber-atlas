import { useState } from 'react'
import { CaliberDialog } from './components/CaliberDialog'
import { CompareBar, MAX_COMPARED } from './components/CompareBar'
import { CompareDialog } from './components/CompareDialog'
import { DrawingDefs } from './components/Drawing'
import { EquivalentsDialog } from './components/EquivalentsDialog'
import { PX_PER_MM, Timeline } from './components/Timeline'
import { Tryzub } from './components/Tryzub'
import { calibers } from './data'
import { usedByUkraine } from './data/ukraine'
import { buildProfile } from './geometry/profile'
import { searchCalibers } from './search'

const span = Math.max(...calibers.map((c) => buildProfile(c).length))

/** Шкала не залежить від пошуку, щоб роки лишалися на місці. */
const range = {
  from: Math.floor(Math.min(...calibers.map((c) => c.service.from)) / 50) * 50,
  to: new Date().getFullYear(),
}

export function App() {
  const [query, setQuery] = useState('')
  const [onlyUkraine, setOnlyUkraine] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [comparedIds, setComparedIds] = useState<string[]>([])
  const [showCompare, setShowCompare] = useState(false)
  const [showEquivalents, setShowEquivalents] = useState(false)

  const visible = searchCalibers(calibers, query).filter(
    (c) => !onlyUkraine || usedByUkraine(c.id),
  )
  const selected = calibers.find((c) => c.id === selectedId)
  const compared = comparedIds.map((id) => calibers.find((c) => c.id === id)!)

  const toggleCompared = (id: string) =>
    setComparedIds((ids) => {
      if (ids.includes(id)) return ids.filter((other) => other !== id)
      return ids.length < MAX_COMPARED ? [...ids, id] : ids
    })

  return (
    <main>
      <DrawingDefs />
      <h1>Caliber Atlas</h1>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Пошук"
          placeholder="Калібр, зброя, армія або рік"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="button"
          className="button"
          aria-pressed={onlyUkraine}
          title="Тризуб на гільзі: набій зараз використовує українська армія"
          onClick={() => setOnlyUkraine(!onlyUkraine)}
        >
          <Tryzub /> Зараз в Україні
        </button>
        <span role="status">
          Показано {visible.length} з {calibers.length}
        </span>
        <span className="scale-bar">
          <i style={{ width: 10 * PX_PER_MM }} /> 10 мм, масштаб однаковий
        </span>
        <button type="button" className="button" onClick={() => setShowEquivalents(true)}>
          Дюйми ↔ мм
        </button>
      </div>

      {visible.length > 0 ? (
        <Timeline calibers={visible} range={range} onSelect={setSelectedId} />
      ) : (
        <div className="empty">
          <p>Нічого не знайдено.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setQuery('')
              setOnlyUkraine(false)
            }}
          >
            Показати всі
          </button>
        </div>
      )}
      {compared.length > 0 && (
        <CompareBar
          calibers={compared}
          onRemove={toggleCompared}
          onClear={() => setComparedIds([])}
          onCompare={() => setShowCompare(true)}
        />
      )}
      {showCompare && <CompareDialog calibers={compared} onClose={() => setShowCompare(false)} />}
      {showEquivalents && <EquivalentsDialog onClose={() => setShowEquivalents(false)} />}
      {selected && (
        <CaliberDialog
          caliber={selected}
          span={span}
          compared={comparedIds.includes(selected.id)}
          compareFull={comparedIds.length >= MAX_COMPARED}
          onToggleCompare={() => {
            toggleCompared(selected.id)
            setSelectedId(undefined)
          }}
          onClose={() => setSelectedId(undefined)}
        />
      )}
    </main>
  )
}
