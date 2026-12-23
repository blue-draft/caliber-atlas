import type { Caliber } from '../data/schema'
import { buildProfile, type Point } from '../geometry/profile'

/** Поля навколо виробу для розмірних ліній, мм. Однакові для всіх, щоб збігався масштаб. */
const LEFT = 20
const RIGHT = 20
const TOP = 3
const ROW = 5

const format = (n: number) => n.toLocaleString('uk', { maximumFractionDigits: 2 })

/** Замкнений симетричний контур. */
const outline = (points: Point[]) =>
  [...points, ...points.toReversed().map(([x, r]): Point => [x, -r])]
    .map(([x, y]) => `${x},${y}`)
    .join(' ')

/** Точки, де контур ламається: на кресленні там видно ребро. */
function edges(points: Point[]): Point[] {
  return points.filter((p, i) => {
    const before = points[i - 1]
    const after = points[i + 1]
    if (!before || !after) return false
    const turn =
      Math.atan2(after[1] - p[1], after[0] - p[0]) - Math.atan2(p[1] - before[1], p[0] - before[0])
    return Math.abs(turn) > 0.14
  })
}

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

/** Креслення в мм. Масштаб однаковий для всіх, доки однакові `span` і ширина на екрані. */
export function Drawing({ caliber, span }: { caliber: Caliber; span: number }) {
  const { length, maxDiameter, parts } = buildProfile(caliber)
  const { bullet, approximate } = caliber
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
  }

  // Останнє місце, де куля має повний діаметр.
  const fullWidthAt = 'length' in bullet ? length - bullet.nose.length : length / 2
  const height = TOP * 2 + maxDiameter + lengths.length * ROW

  return (
    <svg
      className="drawing"
      viewBox={`${-LEFT} ${-half - TOP} ${LEFT + span + RIGHT} ${height}`}
      role="img"
      aria-label={`Креслення: ${caliber.name.uk}`}
    >
      {parts.map((part) => (
        <g key={part.kind} className={`part ${part.material}`}>
          <polygon points={outline(part.points)} />
          {edges(part.points)
            // На носі кулі злами лише від наближення кривої відрізками.
            .filter(([x]) => part.kind === 'case' || x <= fullWidthAt)
            .map(([x, r], i) => (
              <line key={i} x1={x} x2={x} y1={-r} y2={r} />
            ))}
        </g>
      ))}
      <line className="axis" x1={-2} x2={length + 2} y1={0} y2={0} />
      {lengths.map((d, i) => (
        <LengthDimension key={d.to} {...d} from={half + 0.8} y={half + (i + 1) * ROW} />
      ))}
      {caliber.type === 'cartridge' && (
        <DiameterDimension
          x={-4}
          from={-0.6}
          diameter={maxDiameter}
          label={`${approx('case.profile')}⌀ ${format(maxDiameter)}`}
        />
      )}
      <DiameterDimension
        x={length + 4}
        from={fullWidthAt}
        diameter={bullet.diameter}
        label={`${approx('bullet.diameter')}⌀ ${format(bullet.diameter)}`}
      />
    </svg>
  )
}

/** Лінійка в тому самому масштабі, що й креслення. */
export function Ruler({ span }: { span: number }) {
  const marks = Array.from({ length: Math.floor(span / 10) + 1 }, (_, i) => i * 10)
  return (
    <svg className="drawing" viewBox={`${-LEFT} -5 ${LEFT + span + RIGHT} 6`} aria-hidden="true">
      <g className="dimension">
        <path d={`M0 0H${marks.at(-1)}${marks.map((x) => `M${x} 0V-1.5`).join('')}`} />
        {marks.map((x) => (
          <text key={x} x={x} y={-2.3} textAnchor="middle">
            {x}
          </text>
        ))}
        <text x={marks.at(-1)! + 4} y={-2.3}>
          мм
        </text>
      </g>
    </svg>
  )
}

/** Спільна стрілка для розмірних ліній; рендериться один раз на сторінку. */
export function DrawingDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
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
