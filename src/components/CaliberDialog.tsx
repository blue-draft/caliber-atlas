import { Fragment, lazy, Suspense, useState } from 'react'
import type { Caliber } from '../data/schema'
import { splitWeapons, ukraine, usedByUkraine } from '../data/ukraine'
import { weaponPhoto } from '../data/weapons'
import { useLang } from '../i18n'
import { caliberFacts, localName, serviceYears } from '../labels'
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
  const { lang, t } = useLang()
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
          {caliber.name[lang]} <small>({t.types[caliber.type]})</small>
        </>
      }
      onClose={onClose}
    >
      <div className="view-toggle" role="group" aria-label={t.view}>
        <button type="button" className="button" aria-pressed={!in3d} onClick={() => setIn3d(false)}>
          {t.drawing}
        </button>
        <button type="button" className="button" aria-pressed={in3d} onClick={() => setIn3d(true)}>
          {t.model}
        </button>
      </div>
      {in3d ? (
        <Suspense fallback={<div className="model">{t.loading}</div>}>
          <Model caliber={caliber} />
          <p className="legend">
            {t.modelHint}
          </p>
        </Suspense>
      ) : (
        <>
          <Drawing caliber={caliber} span={span} />
          {caliber.type === 'cartridge' && (
            <p className="legend">
              {caliber.case.primer !== 'rimfire' && t.primer}
              {t.hiddenCartridge} {caliber.case.primer === 'rimfire' && `${t.rimfire} `}
              {t.hiddenNote}
            </p>
          )}
          {caliber.type === 'shotshell' && (
            <p className="legend">
              {t.hiddenShot} {t.hiddenNote}
            </p>
          )}
        </>
      )}
      <p className="service">
        {serviceYears(caliber, lang)}, {caliber.service.where[lang]}
      </p>
      <p>{caliber.description[lang]}</p>
      <dl className="facts">
        {caliberFacts(caliber, lang).map(({ key, label, value }) =>
          key === 'weapons' ? (
            <Fragment key={key}>
              {marked.length > 0 && (
                <div>
                  <dt>{t.inUkraine}</dt>
                  <dd>
                    <WeaponList names={marked} caliberId={caliber.id} marked />
                    <UkraineLegend />
                  </dd>
                </div>
              )}
              {rest.length > 0 && (
                <div>
                  <dt>{marked.length > 0 ? t.otherWeapons : label}</dt>
                  <dd>
                    <WeaponList names={rest} caliberId={caliber.id} />
                  </dd>
                </div>
              )}
            </Fragment>
          ) : (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ),
        )}
      </dl>
      {caliber.approximate.length > 0 && (
        <p className="service">
          ≈ {t.approximateData}: {caliber.approximate.map((field) => t.approximate[field]).join(', ')}.
        </p>
      )}
      <button
        type="button"
        className="button compare-toggle"
        disabled={compareFull && !compared}
        onClick={onToggleCompare}
      >
        {compared
          ? t.removeFromCompare
          : compareFull
            ? t.compareFull(MAX_COMPARED)
            : t.addToCompare}
      </button>
      <h3>{t.sources}</h3>
      <ul className="sources">
        {caliber.sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.title}
            </a>
            {source.note && <small> {source.note[lang]}</small>}
          </li>
        ))}
      </ul>
      {marked.length > 0 && (
        <p className="legend">
          {t.ukraineSources}:{' '}
          {marked.map((name, i) => (
            <span key={name}>
              {i > 0 && ', '}
              <a href={ukraine.weapons[name]!.source} target="_blank" rel="noreferrer">
                {localName(name, lang)}
              </a>
            </span>
          ))}
          .
        </p>
      )}
      {photos.length > 0 && (
        <p className="legend">
          {t.photos}:{' '}
          {photos.map((photo, i) => (
            <span key={photo.name}>
              {i > 0 && '; '}
              <a href={photo.page} target="_blank" rel="noreferrer">
                {localName(photo.name, lang)}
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
