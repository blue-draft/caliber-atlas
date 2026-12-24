import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usedByUkraine } from '../data/ukraine'
import { weaponPhoto } from '../data/weapons'
import { buildProfile, noseStartOf } from '../geometry/profile'
import { useLang } from '../i18n'
import {
  captionOpacity,
  introCalibers,
  lineup,
  outlineOpacity,
  stageAt,
  statAt,
  statKeys,
  STEPS,
  stopIds,
  stopYears,
  weaponAt,
  yearAt,
} from '../intro'
import { localName } from '../labels'
import type { Lang } from '../messages'
import type { IntroScene } from '../three/introScene'
import { weaponModels } from '../three/weapons'
import { Shape } from './Shape'
import { CaseTryzub, PX_PER_MM } from './Timeline'

const profiles = introCalibers.map(buildProfile)
const longest = Math.max(...profiles.map((p) => p.length))
const last = STEPS - 1

/** Висота виробу на екрані й відстань між рядками шкали, частки екрана; див. `.intro` у стилях. */
const MIDDLE = 0.45
const ROW = 0.6
/** Центр зброї під підписом і місце для неї, частки екрана. */
const WEAPON = 0.85
const WEAPON_HEIGHT = 0.17

const weapons = stopIds.map((id) => weaponModels[id])

const statFormat = (lang: Lang) =>
  new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const motionQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)')
const watchMotion = (notify: () => void) => {
  const query = motionQuery()
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

/** Місце виробу на шкалі: креслення без 3D, порожній контур, коли 3D готове. */
function Silhouette({ index, small }: { index: number; small?: boolean }) {
  const caliber = introCalibers[index]!
  const profile = profiles[index]!
  const w = profile.length + 1
  const h = profile.maxDiameter + 1
  const mm = small ? `min(var(--mm), ${PX_PER_MM}px)` : 'var(--mm)'
  return (
    <svg
      className="intro-silhouette"
      style={{ width: `calc(${mm} * ${w})` }}
      viewBox={`-0.5 ${-h / 2} ${w} ${h}`}
      aria-hidden="true"
    >
      <Shape profile={profile} noseStart={noseStartOf(caliber, profile)} />
      {usedByUkraine(caliber.id) && <CaseTryzub profile={profile} />}
    </svg>
  )
}

/** Набої атласу, що стоять обабіч назви; на вузькому екрані сховані. */
function Lineup() {
  return lineup.map((group, side) => (
    <div key={side} className={side === 0 ? 'intro-lineup before' : 'intro-lineup'} aria-hidden="true">
      {group.map((caliber) => {
        const profile = buildProfile(caliber)
        const w = profile.length + 1
        const h = profile.maxDiameter + 1
        return (
          <div key={caliber.id}>
            <svg
              style={{ width: `calc(var(--lineup) * ${h})` }}
              viewBox={`${-h / 2} ${-w + 0.5} ${h} ${w}`}
            >
              <g transform="rotate(-90)">
                <Shape profile={profile} noseStart={noseStartOf(caliber, profile)} />
              </g>
            </svg>
            {caliber.service.from}
          </div>
        )
      })}
    </div>
  ))
}

/** Поділки через 10 років між сусідніми зупинками; рядки рівні, тож густота показує час. */
function Ticks({ row, from, to }: { row: number; from: number; to: number }) {
  const ticks: number[] = []
  for (let y = Math.floor(from / 10) * 10 + 10; y < to; y += 10) ticks.push(y)
  return ticks.map((y) => (
    <i
      key={y}
      className="intro-tick"
      style={{ top: `${((row + (y - from) / (to - from)) / STEPS) * 100}%` }}
    />
  ))
}

/** Вступ «Три століття за один скрол»: виріб падає вздовж шкали років від версії до версії. */
export function Intro({ now, total }: { now: number; total: number }) {
  const { lang, t } = useLang()
  const still = useSyncExternalStore(watchMotion, () => motionQuery().matches)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const rulerRef = useRef<HTMLDivElement>(null)
  const yearRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDListElement>(null)
  const [ready, setReady] = useState(false)
  // Через ref, щоб зміна мови не перебудовувала 3D-сцену.
  const numberRef = useRef(statFormat(lang))
  useLayoutEffect(() => {
    numberRef.current = statFormat(lang)
  }, [lang])

  useEffect(() => {
    if (still) return
    const section = sectionRef.current!
    const stage = stageRef.current!
    const rows = [...stage.querySelectorAll<HTMLElement>('.intro-row')]
    const stats = [...statsRef.current!.querySelectorAll('dd')]
    const labels = [...stage.querySelectorAll<HTMLElement>('.intro-weapon')]
    let scene: IntroScene | undefined
    let loading = false
    let stopped = false
    let frame = 0
    let before = 0
    let shown: number | undefined
    let width = 0
    let height = 0
    let pxPerMm = 1

    const measure = () => {
      width = stage.clientWidth
      height = stage.clientHeight
      pxPerMm = rulerRef.current!.offsetWidth / longest
      if (width && height) scene?.resize(width, height)
    }

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(0.1, (time - before) / 1000)
      before = time
      const travel = section.offsetHeight - stage.offsetHeight
      const scrolled = -section.getBoundingClientRect().top / travel
      const target = Math.min(1, Math.max(0, scrolled)) * STEPS
      // Коліщатко крутить ривками, тож показане плавно наздоганяє прокрутку.
      shown = shown === undefined ? target : shown + (target - shown) * (1 - Math.exp(-dt * 9))
      if (Math.abs(target - shown) < 0.001) shown = target
      const p = shown
      const { from, mix, item, tape, align } = stageAt(p)

      const label = yearRef.current!
      const year = String(yearAt(p, now))
      if (label.textContent !== year) label.textContent = year
      stage.style.setProperty('--tape', String(tape))
      statKeys.forEach((key, i) => {
        const { value, approximate } = statAt(key, p)
        const text = (approximate ? '≈ ' : '') + numberRef.current.format(value)
        const cell = stats[i]!
        if (cell.textContent !== text) cell.textContent = text
      })
      // В останньому падінні набій меншає, і сітка вже не показує його масштаб.
      statsRef.current!.style.opacity = String(Math.min(1, Math.max(0, 1 - (p - last - 0.1) * 5)))
      // На титулі над виробом стоїть назва, рік з'являється після неї.
      stage.style.setProperty('--year', String(Math.min(1, Math.max(0, p * 4 - 1))))
      rows.forEach((row, i) => {
        row.style.setProperty('--caption', String(captionOpacity(i, p)))
        row.style.setProperty('--outline', String(outlineOpacity(i, p)))
      })
      // Останнє падіння веде до атласу: набій зменшується до його масштабу.
      const small = Math.min(1, PX_PER_MM / pxPerMm)
      // Зброя в'їжджає праворуч і від'їжджає ліворуч уже під час падіння.
      const weapon = weaponAt(p)
      const weaponWidth = Math.min(width * 0.8, 680)
      labels.forEach((label, i) => {
        const opacity = i === weapon.row ? 1 - Math.min(1, Math.abs(weapon.shift) * 2) : 0
        label.style.opacity = String(opacity)
        label.style.visibility = opacity > 0 ? 'visible' : 'hidden'
      })
      scene?.draw({
        weapon:
          height > 520
            ? {
                index: weapon.row,
                x: width / 2 + weapon.shift * (width + weaponWidth) * 0.55,
                y: height * WEAPON,
                width: weaponWidth,
                height: height * WEAPON_HEIGHT,
              }
            : undefined,
        from,
        to: Math.min(from + 1, last),
        mix,
        align,
        x: width / 2,
        y: height * (MIDDLE + (item - tape) * ROW),
        pxPerMm,
        scale: from === last ? 1 + (small - 1) * mix : 1,
        dt,
      })
    }

    const load = async () => {
      loading = true
      try {
        const { createIntroScene } = await import('../three/introScene')
        if (stopped) return
        scene = createIntroScene(sceneRef.current!, introCalibers, weapons)
        measure()
        setReady(true)
      } catch {
        // Без WebGL лишаються креслення.
      }
    }

    const size = new ResizeObserver(measure)
    size.observe(stage)
    // Поза екраном нічого не малюється, а 3D не вантажиться, доки вступ не видно.
    // Смужка вступу під верхньою панеллю, коли відкрито атлас, не рахується.
    const view = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame)
        if (!entry!.isIntersecting) return
        before = performance.now()
        frame = requestAnimationFrame(tick)
        if (!loading) void load()
      },
      { rootMargin: '-57px 0px -1px' },
    )
    view.observe(section)

    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      scene?.dispose()
      setReady(false)
    }
  }, [still, now])

  // Сторінка з'являється пізніше, ніж браузер шукає ціль посилання, тож #atlas відкриваємо самі.
  useLayoutEffect(() => {
    if (location.hash === '#atlas') document.getElementById('atlas')?.scrollIntoView()
  }, [])

  const years = [...stopYears, now]
  const className = `intro${still ? ' still' : ''}${ready && !still ? ' ready' : ''}`

  return (
    <section ref={sectionRef} className={className} aria-label={t.intro.label}>
      <div ref={stageRef} className="intro-stage">
        <div ref={rulerRef} className="intro-ruler" />
        <div className="intro-grid" />
        <div className="intro-tape">
          {!still && (
            <div className="intro-axis" aria-hidden="true">
              <i className="intro-passed" />
              {stopYears.map((year, i) => (
                <Ticks key={year} row={i} from={year} to={years[i + 1]!} />
              ))}
              {years.map((year, i) => (
                <span key={year} className="intro-dot" style={{ top: `${(i / STEPS) * 100}%` }}>
                  {year}
                </span>
              ))}
            </div>
          )}
          {(still ? stopIds.slice(0, 1) : stopIds).map((id, i) => (
            <div key={id} className="intro-row" style={{ top: `${(MIDDLE + i * ROW) * 100}%` }}>
              <Silhouette index={i} />
              {i === 0 && (
                <>
                  <Lineup />
                  <div className="intro-above">
                    <h1>Caliber Atlas</h1>
                    <p className="intro-lead">{t.intro.lead}</p>
                  </div>
                </>
              )}
              <div className="intro-below">
                <h2>
                  <span className={i === 0 ? 'intro-first' : 'visually-hidden'}>{stopYears[i]} </span>
                  {introCalibers[i]!.name[lang]}
                </h2>
                <p>{t.intro.stops[id]}</p>
                {i === 0 && !still && <p className="intro-hint">{t.intro.hint} ↓</p>}
              </div>
            </div>
          ))}
          {!still && (
            <div className="intro-row" style={{ top: `${(MIDDLE + STEPS * ROW) * 100}%` }}>
              <Silhouette index={last} small />
              <div className="intro-below">
                <p className="intro-lead">{t.intro.final(total)}</p>
              </div>
            </div>
          )}
        </div>
        {!still && (
          <>
            <div ref={yearRef} className="intro-year" aria-hidden="true" />
            <dl ref={statsRef} className="intro-stats" aria-hidden="true">
              {statKeys.map((key) => (
                <div key={key}>
                  <dd />
                  <dt>{t.intro.stats[key]}</dt>
                </div>
              ))}
              <div className="intro-scale">{t.intro.grid}</div>
            </dl>
            <div ref={sceneRef} className="intro-scene" />
            {stopIds.map((id, i) => {
              const { name, length } = weapons[i]!
              const photo = weaponPhoto(name, id)!
              return (
                <p key={id} className="intro-weapon">
                  {localName(name, lang)}, {t.intro.centimetres(Math.round(length / 10))}
                  <a href={photo.page} target="_blank" rel="noreferrer">
                    {t.intro.traced}: {photo.author}, {photo.license}
                  </a>
                </p>
              )
            })}
          </>
        )}
      </div>
    </section>
  )
}
