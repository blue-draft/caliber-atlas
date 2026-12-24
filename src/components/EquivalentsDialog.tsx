import { calibers } from '../data'
import { calibersOf, equivalents, inchToMm } from '../data/equivalents'
import { Modal } from './Modal'

const mm = (value: number) =>
  value.toLocaleString('uk', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Пам'ятка: калібри в дюймах і їхні метричні відповідники. */
export function EquivalentsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Калібри: дюйми й міліметри" onClose={onClose}>
      <p>
        Імперський калібр записано в частках дюйма: .357 – це 0,357 дюйма. Один дюйм дорівнює
        25,4 мм.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Дюйми</th>
              <th scope="col">Точно, мм</th>
              <th scope="col">Метричний аналог</th>
              <th scope="col">В атласі (діаметр кулі, мм)</th>
            </tr>
          </thead>
          <tbody>
            {equivalents.map((row) => (
              <tr key={row.inch}>
                <th scope="row">{row.inch}</th>
                <td>{mm(inchToMm(row.inch))}</td>
                <td>
                  {row.metric ?? '–'}
                  {row.note && <small> {row.note}</small>}
                </td>
                <td>
                  {calibersOf(row, calibers)
                    .map((c) => `${c.name.uk} (${mm(c.type === 'shotshell' ? c.boreDiameter : c.bullet.diameter)})`)
                    .join('; ') || '–'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="service">
        Калібр у назві умовний, тому справжній діаметр кулі трохи інший. Близькі калібри не
        означають, що набої взаємозамінні.
      </p>
    </Modal>
  )
}
