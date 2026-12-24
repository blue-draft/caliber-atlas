import type { Caliber } from '../data/schema'
import { buildProfile } from '../geometry/profile'
import { compareRows } from '../labels'
import { Drawing } from './Drawing'
import { Modal } from './Modal'

/** Креслення одне під одним в одному масштабі та таблиця з даними. */
export function CompareDialog({ calibers, onClose }: { calibers: Caliber[]; onClose: () => void }) {
  const span = Math.max(...calibers.map((c) => buildProfile(c).length))
  return (
    <Modal title="Порівняння калібрів" onClose={onClose}>
      {calibers.map((c) => (
        <figure key={c.id}>
          <figcaption>{c.name.uk}</figcaption>
          <Drawing caliber={c} span={span} showHidden={false} />
        </figure>
      ))}
      <p className="legend">Масштаб однаковий для всіх. Розміри на кресленнях у міліметрах.</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <td />
              {calibers.map((c) => (
                <th key={c.id} scope="col">
                  {c.name.uk}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compareRows(calibers).map(({ label, values }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {values.map((value, i) => (
                  <td key={calibers[i]!.id}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}
