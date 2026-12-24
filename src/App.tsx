import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { CaliberDialog } from './components/CaliberDialog'
import { CompareBar, MAX_COMPARED } from './components/CompareBar'
import { CompareDialog } from './components/CompareDialog'
import { DrawingDefs } from './components/Drawing'
import { EquivalentsDialog } from './components/EquivalentsDialog'
import { Intro } from './components/Intro'
import { LangMenu } from './components/LangMenu'
import { Timeline } from './components/Timeline'
import { Tryzub } from './components/Tryzub'
import { calibers } from './data'
import { usedByUkraine } from './data/ukraine'
import { buildProfile } from './geometry/profile'
import { initialLang, LangContext, saveLang } from './i18n'
import { messages, type Lang } from './messages'
import { searchCalibers } from './search'

const span = Math.max(...calibers.map((c) => buildProfile(c).length))

/** Шкала не залежить від пошуку, щоб роки лишалися на місці. */
const range = {
  from: Math.floor(Math.min(...calibers.map((c) => c.service.from)) / 50) * 50,
  to: new Date().getFullYear(),
}

export function App() {
  const [lang, setLang] = useState(initialLang)
  const t = messages[lang]
  const [query, setQuery] = useState('')
  const [onlyUkraine, setOnlyUkraine] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [comparedIds, setComparedIds] = useState<string[]>([])
  const [showCompare, setShowCompare] = useState(false)
  const [showEquivalents, setShowEquivalents] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // Фільтр змінили посеред списку: показуємо результати від початку, панель лишається на місці.
  const results = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const list = results.current!
    const bar = list.previousElementSibling!
    const hidden = bar.getBoundingClientRect().bottom - list.getBoundingClientRect().top
    if (hidden > 1) window.scrollBy({ top: -hidden, behavior: 'instant' })
  }, [query, onlyUkraine])

  const changeLang = (next: Lang) => {
    saveLang(next)
    setLang(next)
  }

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
    <LangContext value={lang}>
      <nav className="top-bar">
        <a className="button" href="#atlas">
          {t.intro.skip} ↓
        </a>
        <button type="button" className="button" onClick={() => setShowEquivalents(true)}>
          {t.inchToMm}
        </button>
        <LangMenu onChange={changeLang} />
      </nav>
      <Intro now={range.to} total={calibers.length} />
      <main id="atlas" style={{ '--longest': span + 1 } as CSSProperties}>
        <DrawingDefs />
        <div className="atlas-head">
          <strong className="site-name">Caliber Atlas</strong>
          <span className="scale-bar">
            <i /> {t.scale}
          </span>
        </div>
        <div className="toolbar">
          <input
            type="search"
            aria-label={t.search}
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="button"
            aria-pressed={onlyUkraine}
            title={t.ukraineNowTitle}
            onClick={() => setOnlyUkraine(!onlyUkraine)}
          >
            <Tryzub /> {t.ukraineNow}
          </button>
          <span role="status">
            {t.shown(visible.length, calibers.length)}
          </span>
        </div>

        <div className="results" ref={results}>
          {visible.length > 0 ? (
            <Timeline calibers={visible} range={range} onSelect={setSelectedId} />
          ) : (
            <div className="empty">
              <p>{t.nothingFound}</p>
              <button
                type="button"
                className="button"
                onClick={() => {
                  setQuery('')
                  setOnlyUkraine(false)
                }}
              >
                {t.showAll}
              </button>
            </div>
          )}
        </div>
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
    </LangContext>
  )
}
