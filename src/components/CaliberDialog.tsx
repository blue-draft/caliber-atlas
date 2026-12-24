import type { Caliber } from '../data/schema'
import { weaponPhoto } from '../data/weapons'
import { approximateLabels, caliberFacts, serviceYears, typeLabels } from '../labels'
import { MAX_COMPARED } from './CompareBar'
import { Drawing } from './Drawing'
import { Modal } from './Modal'
import { WeaponList } from './WeaponList'

/** Картка калібру: креслення, історія, дані та джерела. */
export function CaliberDialog(props: {
  caliber: Caliber
  span: number
  compared: boolean
  /** Уже обрано найбільшу кількість калібрів. */
  compareFull: boolean
  onToggleCompare: () => void
  onClose: () => void
}) {
  const { caliber, span, compared, compareFull, onToggleCompare, onClose } = props
  const photos = caliber.weapons.flatMap((name) => {
    const photo = weaponPhoto(name)
    return photo ? [{ name, ...photo }] : []
  })

  return (
    <Modal
      title={
        <>
          {caliber.name.uk} <small>({typeLabels[caliber.type]})</small>
        </>
      }
      onClose={onClose}
    >
      <Drawing caliber={caliber} span={span} />
      {caliber.type === 'cartridge' && (
        <p className="legend">
          {caliber.case.primer !== 'rimfire' && '1 – капсуль, '}2 – порох, 3 – куля в гільзі.{' '}
          {caliber.case.primer === 'rimfire' &&
            'Окремого капсуля немає: запальна суміш у фланці гільзи. '}
          Штрихова лінія показує сховане в гільзі, схематично.
        </p>
      )}
      <p className="service">
        {serviceYears(caliber)}, {caliber.service.where.uk}
      </p>
      <p>{caliber.description.uk}</p>
      <dl className="facts">
        {caliberFacts(caliber).map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{label === 'Зброя' ? <WeaponList names={caliber.weapons} /> : value}</dd>
          </div>
        ))}
      </dl>
      {caliber.approximate.length > 0 && (
        <p className="service">
          ≈ Приблизні дані: {caliber.approximate.map((field) => approximateLabels[field]).join(', ')}.
        </p>
      )}
      <button
        type="button"
        className="button compare-toggle"
        disabled={compareFull && !compared}
        onClick={onToggleCompare}
      >
        {compared
          ? 'Прибрати з порівняння'
          : compareFull
            ? `Уже обрано ${MAX_COMPARED} калібри`
            : 'Додати до порівняння'}
      </button>
      <h3>Джерела</h3>
      <ul className="sources">
        {caliber.sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.title}
            </a>
            {source.note && <small> {source.note}</small>}
          </li>
        ))}
      </ul>
      {photos.length > 0 && (
        <p className="legend">
          Фото зброї, Wikimedia Commons:{' '}
          {photos.map((photo, i) => (
            <span key={photo.name}>
              {i > 0 && '; '}
              <a href={photo.page} target="_blank" rel="noreferrer">
                {photo.name}
              </a>{' '}
              – {photo.author}, {photo.license}
            </span>
          ))}
          .
        </p>
      )}
    </Modal>
  )
}
