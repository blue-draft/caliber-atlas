import { useEffect, useState } from 'react'
import { ukraine } from '../data/ukraine'
import { weaponPhoto } from '../data/weapons'
import { useLang } from '../i18n'
import { localName } from '../labels'
import { UkraineMark } from './Tryzub'

const WIDTH = 300
const GAP = 8
/** Висота картки з фото; якщо зверху стільки немає, вона стає під назвою. */
const HEIGHT = 225

interface Preview {
  name: string
  left: number
  top: number
  below: boolean
}

/** Назви зброї; фото з'являється після наведення, фокуса або дотику. */
export function WeaponList(props: { names: string[]; caliberId: string; marked?: boolean }) {
  const { names, caliberId, marked = false } = props
  const { lang } = useLang()
  const [preview, setPreview] = useState<Preview>()
  const photo = preview && weaponPhoto(preview.name, caliberId)

  const show = (name: string, target: HTMLElement) => {
    const { left, top, bottom } = target.getBoundingClientRect()
    const maxLeft = document.documentElement.clientWidth - WIDTH - GAP
    const below = top < HEIGHT
    setPreview({
      name,
      left: Math.max(GAP, Math.min(left, maxLeft)),
      top: below ? bottom + GAP : top - GAP,
      below,
    })
  }
  const hide = () => setPreview(undefined)

  // Фото стоїть відносно вікна, тож під час прокрутки воно відірвалося б від назви.
  useEffect(() => {
    if (!preview) return
    const close = () => setPreview(undefined)
    window.addEventListener('scroll', close, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', close, { capture: true })
  }, [preview])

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
          className={preview.below ? 'weapon-preview below' : 'weapon-preview'}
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
