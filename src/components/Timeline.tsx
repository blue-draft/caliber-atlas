import { epochs, type Caliber } from '../data/schema'
import { usedByUkraine } from '../data/ukraine'
import { buildProfile, noseStartOf, widestSpan, type Profile } from '../geometry/profile'
import { useLang } from '../i18n'
import { serviceYears } from '../labels'
import { Shape } from './Shape'
import { TRYZUB_RATIO } from './Tryzub'

/** Єдиний масштаб усіх набоїв на шкалі. */
export const PX_PER_MM = 3

/** Поле навколо виробу, щоб контур не обрізався, мм. */
const PAD = 0.5
/** Найменша ширина шкали (див. `.timeline`) і місце під підпис, пікселі. */
const MIN_WIDTH = 952
const LABEL_WIDTH = 450

export interface YearRange {
  from: number
  to: number
}

/** Тризуб на гільзі: набій зараз використовує українська армія. */
function CaseTryzub({ profile }: { profile: Profile }) {
  const { x, diameter } = widestSpan(
    profile.parts.filter((p) => p.kind === 'case').toSorted((a, b) => span(b) - span(a))[0]!.points,
  )
  const height = diameter * 0.66
  const width = height / TRYZUB_RATIO
  return (
    <use
      href="#tryzub"
      className="case-tryzub"
      x={x - width / 2}
      y={-height / 2}
      width={width}
      height={height}
    />
  )
}

const span = ({ points }: Profile['parts'][number]) => points.at(-1)![0] - points[0]![0]

function Row(props: { caliber: Caliber; range: YearRange; onSelect: () => void }) {
  const { caliber, range, onSelect } = props
  const { service } = caliber
  const { lang, t } = useLang()
  const profile = buildProfile(caliber)
  const w = profile.length + PAD * 2
  const h = profile.maxDiameter + PAD * 2

  const share = (year: number) => (year - range.from) / (range.to - range.from)
  const start = share(service.from)
  const end = share(service.to ?? range.to)
  // Набій стоїть на початку служби, а підпис з того боку, де для нього є місце.
  const labelLeft = start * MIN_WIDTH > LABEL_WIDTH

  return (
    <li className="row">
      <button
        type="button"
        className={labelLeft ? 'item label-left' : 'item'}
        style={{ marginLeft: `min(${start * 100}%, 100% - ${w * PX_PER_MM}px)` }}
        aria-haspopup="dialog"
        onClick={onSelect}
      >
        <svg
          width={w * PX_PER_MM}
          height={h * PX_PER_MM}
          viewBox={`${-PAD} ${-h / 2} ${w} ${h}`}
          aria-hidden="true"
        >
          <Shape profile={profile} noseStart={noseStartOf(caliber, profile)} />
          {usedByUkraine(caliber.id) && <CaseTryzub profile={profile} />}
        </svg>
        <span className="item-text">
          <b>{caliber.name[lang]}</b> <span>({t.types[caliber.type]})</span>
          <span>
            {serviceYears(caliber, lang)}, {service.where[lang]}
          </span>
        </span>
      </button>
      <div
        className={service.to === null ? 'bar ongoing' : 'bar'}
        style={{ marginLeft: `${start * 100}%`, width: `${(end - start) * 100}%` }}
      />
    </li>
  )
}

/** Шкала років: кожен калібр стоїть на початку служби, смуга показує її тривалість. */
export function Timeline(props: {
  calibers: Caliber[]
  range: YearRange
  onSelect: (id: string) => void
}) {
  const { calibers, range, onSelect } = props
  const { t } = useLang()
  const years: number[] = []
  for (let y = Math.ceil(range.from / 50) * 50; y <= range.to; y += 50) years.push(y)
  const left = (y: number) => `${((y - range.from) / (range.to - range.from)) * 100}%`

  return (
    <div className="timeline-scroll">
      <div className="timeline">
        <div className="axis-years" aria-hidden="true">
          {years.map((y) => (
            <span key={y} style={{ left: left(y) }}>
              {y}
            </span>
          ))}
        </div>
        <div className="grid" aria-hidden="true">
          {years.map((y) => (
            <i key={y} style={{ left: left(y) }} />
          ))}
        </div>
        {epochs.map((epoch) => {
          const group = calibers
            .filter((c) => c.epoch === epoch)
            .sort((a, b) => a.service.from - b.service.from)
          if (group.length === 0) return null
          return (
            <section key={epoch} className="epoch">
              <h2>
                {t.epochs[epoch].name} <small>{t.epochs[epoch].years}</small>
              </h2>
              <ul className="rows">
                {group.map((c) => (
                  <Row key={c.id} caliber={c} range={range} onSelect={() => onSelect(c.id)} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
