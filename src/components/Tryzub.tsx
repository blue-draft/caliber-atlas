import type { UkraineStatus } from '../data/ukraine'
import { useLang } from '../i18n'
import { TRYZUB_CENTER, TRYZUB_SIDE } from './tryzubPaths'

/** Висота знака відносно ширини. */
export const TRYZUB_RATIO = 200 / 120

/** Контур малого герба України (Wikimedia Commons, суспільне надбання); один раз на сторінку. */
export function TryzubSymbol() {
  return (
    <symbol id="tryzub" viewBox="-60 12.5 120 200">
      <path d={TRYZUB_CENTER} />
      <path
        id="tryzub-side"
        d={TRYZUB_SIDE}
      />
      <use href="#tryzub-side" transform="scale(-1 1)" />
    </symbol>
  )
}

/** Знак у тексті, заввишки з рядок. */
export function Tryzub() {
  return (
    <svg className="tryzub" viewBox="0 0 120 200" aria-hidden="true">
      <use href="#tryzub" width="120" height="200" />
    </svg>
  )
}

/** Позначка біля назви зброї: тризуб або синьо-жовта смужка. */
export function UkraineMark({ status }: { status: UkraineStatus }) {
  const label = useLang().t.ukraineStatus[status]
  return (
    <span className="ukraine-mark" role="img" aria-label={label} title={label}>
      {status === 'made' ? <Tryzub /> : <i className="flag" />}
    </span>
  )
}

export function UkraineLegend() {
  const { made, used } = useLang().t.ukraineStatus
  return (
    <p className="legend">
      <Tryzub /> {made}, <i className="flag" /> {used}
    </p>
  )
}
