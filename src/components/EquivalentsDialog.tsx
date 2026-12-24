import { calibers } from '../data'
import { calibersOf, equivalents, inchToMm } from '../data/equivalents'
import { useLang } from '../i18n'
import { Modal } from './Modal'

/** Пам'ятка: калібри в дюймах і їхні метричні відповідники. */
export function EquivalentsDialog({ onClose }: { onClose: () => void }) {
  const { lang, t } = useLang()
  const mm = (value: number) =>
    value.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const metric = (name: string) =>
    lang === 'uk' ? name : name.replaceAll(',', '.').replaceAll('мм', 'mm')
  return (
    <Modal title={t.equivalentsTitle} onClose={onClose}>
      <p>{t.equivalentsIntro}</p>
      <div className="table-scroll compact">
        <table>
          <thead>
            <tr>
              {t.equivalentsColumns.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {equivalents.map((row) => (
              <tr key={row.inch}>
                <th scope="row">{row.inch}</th>
                <td>{mm(inchToMm(row.inch))}</td>
                <td>
                  {row.metric ? metric(row.metric) : '–'}
                  {row.note && <small> {row.note[lang]}</small>}
                </td>
                <td>
                  {calibersOf(row, calibers)
                    .map((c) => `${c.name[lang]} (${mm(c.type === 'shotshell' ? c.boreDiameter : c.bullet.diameter)})`)
                    .join('; ') || '–'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="service">
        {t.equivalentsHint}
      </p>
    </Modal>
  )
}
