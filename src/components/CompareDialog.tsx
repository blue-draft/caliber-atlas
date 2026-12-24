import type { Caliber } from '../data/schema'
import { buildProfile } from '../geometry/profile'
import { useLang } from '../i18n'
import { compareRows } from '../labels'
import { Drawing } from './Drawing'
import { Modal } from './Modal'

/** Креслення одне під одним в одному масштабі та таблиця з даними. */
export function CompareDialog({ calibers, onClose }: { calibers: Caliber[]; onClose: () => void }) {
  const { lang, t } = useLang()
  const span = Math.max(...calibers.map((c) => buildProfile(c).length))
  return (
    <Modal title={t.compareTitle} onClose={onClose}>
      {calibers.map((c) => (
        <figure key={c.id}>
          <figcaption>{c.name[lang]}</figcaption>
          <Drawing caliber={c} span={span} showHidden={false} shared />
        </figure>
      ))}
      <p className="legend">{t.compareHint}</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <td />
              {calibers.map((c) => (
                <th key={c.id} scope="col">
                  {c.name[lang]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compareRows(calibers, lang).map(({ key, label, values }) => (
              <tr key={key}>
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
