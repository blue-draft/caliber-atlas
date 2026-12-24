import { useState } from 'react'
import { ukraine } from '../data/ukraine'
import { weaponPhoto } from '../data/weapons'
import { useLang } from '../i18n'
import { localName } from '../labels'
import { UkraineMark } from './Tryzub'

const WIDTH = 300
const GAP = 8

interface Preview {
  name: string
  left: number
  top: number
}

/** Назви зброї; фото з'являється після наведення, фокуса або дотику. */
export function WeaponList(props: { names: string[]; caliberId: string; marked?: boolean }) {
  const { names, caliberId, marked = false } = props
  const { lang } = useLang()
  const [preview, setPreview] = useState<Preview>()
  const photo = preview && weaponPhoto(preview.name, caliberId)

  const show = (name: string, target: HTMLElement) => {
    const { left, top } = target.getBoundingClientRect()
    const maxLeft = document.documentElement.clientWidth - WIDTH - GAP
    setPreview({ name, left: Math.max(GAP, Math.min(left, maxLeft)), top: top - GAP })
  }
  const hide = () => setPreview(undefined)

  return (
    <ul className="weapons">
      {names.map((name) => (
        <li key={name}>
          {marked && <UkraineMark status={ukraine.weapons[name]!.status} />}
          {weaponPhoto(name, caliberId) ? (
            <button
              type="button"
              onMouseEnter={(e) => show(name, e.currentTarget)}
              onMouseLeave={hide}
              onFocus={(e) => show(name, e.currentTarget)}
              onBlur={hide}
              onClick={(e) => show(name, e.currentTarget)}
            >
              {localName(name, lang)}
            </button>
          ) : (
            localName(name, lang)
          )}
        </li>
      ))}
      {preview && photo && (
        <li
          className="weapon-preview"
          role="tooltip"
          style={{ left: preview.left, top: preview.top, width: WIDTH }}
        >
          <img src={photo.src} alt={localName(preview.name, lang)} />
          {localName(preview.name, lang)}
          <small>
            {photo.author}, {photo.license}
          </small>
        </li>
      )}
    </ul>
  )
}
