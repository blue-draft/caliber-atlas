import { createContext, useContext, type CSSProperties } from 'react'
import type { Caliber, Shotshell } from '../data/schema'
import { buildProfile, noseStartOf } from '../geometry/profile'
import { hiddenParts, shotshellParts, shotshellPrimer } from '../geometry/hidden'
import { useLang } from '../i18n'
import { formatNumber } from '../labels'
import { NARROW, useMedia } from '../media'
import { Shape } from './Shape'
import { TryzubSymbol } from './Tryzub'

/** Поля навколо виробу для розмірних ліній, мм. */
const SIDE = 20
const TOP = 3
/** Додаткове місце вгорі для номерів частин усередині гільзи. */
const CALLOUTS = 4
const ROW = 5

/** На телефоні: текст близько 10 пікселів на кресленні завширшки близько 306. */
const NARROW_WIDTH = 306
const NARROW_TEXT = 10
const NARROW_SIDE = 16
const TEXT = 2.6
/** Коротші вироби не розтягуються на всю ширину. */
const NARROW_SPAN = 40

/** У скільки разів збільшити написи, щоб їх було видно на вузькому екрані. */
const narrowScale = (span: number) =>
  (NARROW_TEXT * span) / (TEXT * NARROW_WIDTH - NARROW_TEXT * 2 * NARROW_SIDE)

/** Збільшення написів, відступів і тонких ліній; розміри виробу не змінює. */
const ScaleContext = createContext(1)

function LengthDimension(props: { to: number; y: number; from: number; label: string }) {
  const { to, y, from, label } = props
  const k = useContext(ScaleContext)
  return (
    <g className="dimension">
      <path d={`M0 ${from}V${y + k}M${to} ${from}V${y + k}`} className="extension" />
      <line x1={0} x2={to} y1={y} y2={y} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
      <text x={to / 2} y={y - 0.8 * k} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

function DiameterDimension(props: { x: number; from: number; diameter: number; label: string }) {
  const { x, from, diameter, label } = props
  const r = diameter / 2
  const side = Math.sign(x - from)
  const k = useContext(ScaleContext)
  return (
    <g className="dimension">
      <path d={`M${from} ${-r}H${x + side * k}M${from} ${r}H${x + side * k}`} className="extension" />
      <line x1={x} x2={x} y1={-r} y2={r} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
      <text x={x + side * 1.2 * k} y={0.9 * k} textAnchor={side > 0 ? 'start' : 'end'}>
        {label}
      </text>
    </g>
  )
}

/** Номер над гільзою з виноскою до частини всередині. */
function Callout({ n, x, top }: { n: number; x: number; top: number }) {
  const k = useContext(ScaleContext)
  return (
    <g className="callout">
      <line x1={x} x2={x} y1={top - 0.8 * k} y2={-1} />
      <circle cx={x} cy={-1} r={0.35 * k} />
      <text x={x} y={top - 1.4 * k} textAnchor="middle">
        {n}
      </text>
    </g>
  )
}

/** Штрихові контури схованого в гільзі: 1 капсуль, 2 порох, 3 куля. */
function Hidden({ caliber, top }: { caliber: Extract<Caliber, { type: 'cartridge' }>; top: number }) {
  const { primer, bullet } = hiddenParts(caliber)
  const base = bullet[0]![0]
  const mouth = bullet.at(-1)![0]
  const side = (sign: 1 | -1) => bullet.map(([x, r]) => `${x},${sign * r}`)
  const start = primer?.depth ?? 0
  return (
    <>
      <polyline className="hidden" points={[...side(-1).toReversed(), ...side(1)].join(' ')} />
      {primer && (
        <>
          <path
            className="hidden"
            d={`M0 ${-primer.diameter / 2}H${primer.depth}V${primer.diameter / 2}H0`}
          />
          <Callout n={1} x={primer.depth / 2} top={top} />
        </>
      )}
      <Callout n={2} x={(start + base) / 2} top={top} />
      <Callout n={3} x={(base + mouth) / 2} top={top} />
    </>
  )
}

/** Штрихові контури всередині дробового набою: 1 капсуль, 2 порох, 3 пиж, 4 дріб. */
function HiddenShot({ caliber, top }: { caliber: Shotshell; top: number }) {
  const { radius, powder, wad, shot, pellets } = shotshellParts(caliber)
  const { diameter, depth } = shotshellPrimer
  return (
    <>
      <g className="pellets">
        {pellets.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={caliber.shot.diameter / 2} />
        ))}
      </g>
      <path className="hidden" d={`M0 ${-diameter / 2}H${depth}V${diameter / 2}H0`} />
      <path
        className="hidden"
        d={`M${powder[0]} ${-radius}H${shot[1]}V${radius}H${powder[0]}zM${wad[0]} ${-radius}V${radius}M${shot[0]} ${-radius}V${radius}`}
      />
      {[[0, depth], powder, wad, shot].map(([from, to], i) => (
        <Callout key={i} n={i + 1} x={(from! + to!) / 2} top={top} />
      ))}
    </>
  )
}

/**
 * Креслення в мм. Масштаб однаковий для всіх, доки однакові `span` і ширина на екрані.
 * На телефоні одиночне креслення займає всю ширину; у порівнянні (`shared`) масштаб лишається спільним.
 */
export function Drawing(props: {
  caliber: Caliber
  span: number
  showHidden?: boolean
  shared?: boolean
}) {
  const { caliber, showHidden = true, shared = false } = props
  const narrow = useMedia(NARROW)
  const { lang, t } = useLang()
  const format = (n: number) => formatNumber(n, lang)
  const profile = buildProfile(caliber)
  const { length, maxDiameter } = profile
  const span = narrow && !shared ? Math.max(length, NARROW_SPAN) : props.span
  const k = narrow ? narrowScale(span) : 1
  const margin = narrow ? NARROW_SIDE * k : SIDE
  const { approximate } = caliber
  const single = caliber.type === 'round-ball' || caliber.type === 'minie'
  const half = maxDiameter / 2
  const approx = (field: Caliber['approximate'][number]) => (approximate.includes(field) ? '≈ ' : '')

  const lengths: { to: number; label: string }[] = []
  if (caliber.type === 'cartridge') {
    const caseLength = caliber.case.profile.at(-1)![0]
    lengths.push(
      { to: caseLength, label: approx('case.profile') + format(caseLength) },
      { to: length, label: approx('overallLength') + format(length) },
    )
  } else if (caliber.type === 'minie') {
    lengths.push({ to: length, label: approx('bullet.length') + format(length) })
  } else if (caliber.type === 'shotshell') {
    lengths.push({ to: length, label: approx('case.profile') + format(length) })
  }

  const front =
    caliber.type === 'shotshell'
      ? { diameter: caliber.case.profile.at(-1)![1], field: 'case.profile' as const }
      : { diameter: caliber.bullet.diameter, field: 'bullet.diameter' as const }
  const noseStart = noseStartOf(caliber, profile)
  const top = (TOP + (showHidden && !single ? CALLOUTS : 0)) * k
  const height = top + (TOP + lengths.length * ROW) * k + maxDiameter

  return (
    <ScaleContext value={k}>
      <svg
        className="drawing"
        viewBox={`${-margin} ${-half - top} ${margin + span + margin} ${height}`}
        style={{ '--k': k } as CSSProperties}
        role="img"
        aria-label={t.drawingOf(caliber.name[lang])}
      >
        <Shape profile={profile} noseStart={noseStart} />
        {showHidden && caliber.type === 'cartridge' && <Hidden caliber={caliber} top={-half} />}
        {showHidden && caliber.type === 'shotshell' && <HiddenShot caliber={caliber} top={-half} />}
        <line className="axis" x1={-2} x2={length + 2} y1={0} y2={0} />
        {lengths.map((d, i) => (
          <LengthDimension key={d.to} {...d} from={half + 0.8 * k} y={half + (i + 1) * ROW * k} />
        ))}
        {!single && (
          <DiameterDimension
            x={-4 * k}
            from={-0.6}
            diameter={maxDiameter}
            label={`${approx('case.profile')}⌀ ${format(maxDiameter)}`}
          />
        )}
        <DiameterDimension
          x={length + 4 * k}
          from={noseStart}
          diameter={front.diameter}
          label={`${approx(front.field)}⌀ ${format(front.diameter)}`}
        />
      </svg>
    </ScaleContext>
  )
}

/** Спільні стрілка для розмірних ліній і тризуб; рендериться один раз на сторінку. */
export function DrawingDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <TryzubSymbol />
      <marker
        id="arrow"
        viewBox="0 0 6 4"
        refX="6"
        refY="2"
        // У товщинах лінії (0,12 мм), щоб стрілка росла разом із нею.
        markerWidth="15"
        markerHeight="10"
        orient="auto-start-reverse"
      >
        <path d="M0 0L6 2L0 4z" className="arrow" />
      </marker>
    </svg>
  )
}
