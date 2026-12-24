import type { Caliber, Shotshell } from '../data/schema'
import { buildProfile, noseStartOf } from '../geometry/profile'
import { hiddenParts, shotshellParts, shotshellPrimer } from '../geometry/hidden'
import { useLang } from '../i18n'
import { formatNumber } from '../labels'
import { Shape } from './Shape'
import { TryzubSymbol } from './Tryzub'

/** Поля навколо виробу для розмірних ліній, мм. */
const LEFT = 20
const RIGHT = 20
const TOP = 3
/** Додаткове місце вгорі для номерів частин усередині гільзи. */
const CALLOUTS = 4
const ROW = 5

function LengthDimension(props: { to: number; y: number; from: number; label: string }) {
  const { to, y, from, label } = props
  return (
    <g className="dimension">
      <path d={`M0 ${from}V${y + 1}M${to} ${from}V${y + 1}`} className="extension" />
      <line x1={0} x2={to} y1={y} y2={y} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
      <text x={to / 2} y={y - 0.8} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

function DiameterDimension(props: { x: number; from: number; diameter: number; label: string }) {
  const { x, from, diameter, label } = props
  const r = diameter / 2
  const side = Math.sign(x - from)
  return (
    <g className="dimension">
      <path d={`M${from} ${-r}H${x + side}M${from} ${r}H${x + side}`} className="extension" />
      <line x1={x} x2={x} y1={-r} y2={r} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
      <text x={x + side * 1.2} y={0.9} textAnchor={side > 0 ? 'start' : 'end'}>
        {label}
      </text>
    </g>
  )
}

/** Номер над гільзою з виноскою до частини всередині. */
function Callout({ n, x, top }: { n: number; x: number; top: number }) {
  return (
    <g className="callout">
      <line x1={x} x2={x} y1={top - 0.8} y2={-1} />
      <circle cx={x} cy={-1} r={0.35} />
      <text x={x} y={top - 1.4} textAnchor="middle">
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

/** Креслення в мм. Масштаб однаковий для всіх, доки однакові `span` і ширина на екрані. */
export function Drawing(props: { caliber: Caliber; span: number; showHidden?: boolean }) {
  const { caliber, span, showHidden = true } = props
  const { lang, t } = useLang()
  const format = (n: number) => formatNumber(n, lang)
  const profile = buildProfile(caliber)
  const { length, maxDiameter } = profile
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
  const top = TOP + (showHidden && !single ? CALLOUTS : 0)
  const height = top + TOP + maxDiameter + lengths.length * ROW

  return (
    <svg
      className="drawing"
      viewBox={`${-LEFT} ${-half - top} ${LEFT + span + RIGHT} ${height}`}
      role="img"
      aria-label={t.drawingOf(caliber.name[lang])}
    >
      <Shape profile={profile} noseStart={noseStart} />
      {showHidden && caliber.type === 'cartridge' && <Hidden caliber={caliber} top={-half} />}
      {showHidden && caliber.type === 'shotshell' && <HiddenShot caliber={caliber} top={-half} />}
      <line className="axis" x1={-2} x2={length + 2} y1={0} y2={0} />
      {lengths.map((d, i) => (
        <LengthDimension key={d.to} {...d} from={half + 0.8} y={half + (i + 1) * ROW} />
      ))}
      {!single && (
        <DiameterDimension
          x={-4}
          from={-0.6}
          diameter={maxDiameter}
          label={`${approx('case.profile')}⌀ ${format(maxDiameter)}`}
        />
      )}
      <DiameterDimension
        x={length + 4}
        from={noseStart}
        diameter={front.diameter}
        label={`${approx(front.field)}⌀ ${format(front.diameter)}`}
      />
    </svg>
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
        markerWidth="1.8"
        markerHeight="1.2"
        markerUnits="userSpaceOnUse"
        orient="auto-start-reverse"
      >
        <path d="M0 0L6 2L0 4z" className="arrow" />
      </marker>
    </svg>
  )
}
