import { Fragment, lazy, Suspense, useState } from 'react'
import type { Caliber } from '../data/schema'
import { splitWeapons, ukraine, usedByUkraine } from '../data/ukraine'
import { weaponPhoto } from '../data/weapons'
import { approximateLabels, caliberFacts, serviceYears, typeLabels } from '../labels'
import { MAX_COMPARED } from './CompareBar'
import { Drawing } from './Drawing'
import { Modal } from './Modal'
import { UkraineLegend } from './Tryzub'
import { WeaponList } from './WeaponList'

/** Three.js великий, тому завантажується лише після вибору 3D. */
const Model = lazy(() => import('./Model'))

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
  const [in3d, setIn3d] = useState(false)
  const { marked, rest } = usedByUkraine(caliber.id)
    ? splitWeapons(caliber.weapons)
    : { marked: [], rest: caliber.weapons }
  const photos = caliber.weapons.flatMap((name) => {
    const photo = weaponPhoto(name, caliber.id)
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
      <div className="view-toggle" role="group" aria-label="Вигляд">
        <button type="button" className="button" aria-pressed={!in3d} onClick={() => setIn3d(false)}>
          Креслення
        </button>
        <button type="button" className="button" aria-pressed={in3d} onClick={() => setIn3d(true)}>
          3D
        </button>
      </div>
      {in3d ? (
        <Suspense fallback={<div className="model">Завантаження…</div>}>
          <Model caliber={caliber} />
          <p className="legend">
            Обертайте мишкою або пальцем, коліщатко змінює відстань. Розмір підігнано під вікно, це
            не спільний масштаб.
          </p>
        </Suspense>
      ) : (
        <>
          <Drawing caliber={caliber} span={span} />
          {caliber.type === 'cartridge' && (
            <p className="legend">
              {caliber.case.primer !== 'rimfire' && '1 – капсуль, '}2 – порох, 3 – куля в гільзі.{' '}
              {caliber.case.primer === 'rimfire' &&
                'Окремого капсуля немає: запальна суміш у фланці гільзи. '}
              Штрихова лінія показує сховане в гільзі, схематично.
            </p>
          )}
          {caliber.type === 'shotshell' && (
            <p className="legend">
              1 – капсуль, 2 – порох, 3 – пиж, 4 – дріб. Штрихова лінія показує сховане в гільзі,
              схематично.
            </p>
          )}
        </>
      )}
      <p className="service">
        {serviceYears(caliber)}, {caliber.service.where.uk}
      </p>
      <p>{caliber.description.uk}</p>
      <dl className="facts">
        {caliberFacts(caliber).map(({ label, value }) =>
          label === 'Зброя' ? (
            <Fragment key={label}>
              {marked.length > 0 && (
                <div>
                  <dt>В Україні</dt>
                  <dd>
                    <WeaponList names={marked} caliberId={caliber.id} marked />
                    <UkraineLegend />
                  </dd>
                </div>
              )}
              {rest.length > 0 && (
                <div>
                  <dt>{marked.length > 0 ? 'Інша зброя' : label}</dt>
                  <dd>
                    <WeaponList names={rest} caliberId={caliber.id} />
                  </dd>
                </div>
              )}
            </Fragment>
          ) : (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ),
        )}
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
      {marked.length > 0 && (
        <p className="legend">
          Зброя в Україні, Wikipedia:{' '}
          {marked.map((name, i) => (
            <span key={name}>
              {i > 0 && ', '}
              <a href={ukraine.weapons[name]!.source} target="_blank" rel="noreferrer">
                {name}
              </a>
            </span>
          ))}
          .
        </p>
      )}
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
