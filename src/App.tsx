import { useState } from 'react'
import { CaliberDialog } from './components/CaliberDialog'
import { DrawingDefs } from './components/Drawing'
import { EquivalentsDialog } from './components/EquivalentsDialog'
import { PX_PER_MM, Timeline } from './components/Timeline'
import { calibers } from './data'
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
  const [selectedId, setSelectedId] = useState<string>()
  const [showEquivalents, setShowEquivalents] = useState(false)

  const visible = searchCalibers(calibers, query)
  const selected = calibers.find((c) => c.id === selectedId)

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
          <button type="button" className="button" onClick={() => setQuery('')}>
            Очистити пошук
          </button>
        </div>
      )}
      {showEquivalents && <EquivalentsDialog onClose={() => setShowEquivalents(false)} />}
      {selected && (
        <CaliberDialog caliber={selected} span={span} onClose={() => setSelectedId(undefined)} />
      )}
    </main>
  )
}
