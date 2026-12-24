import { useEffect, useRef, type ReactNode } from 'react'
import { useLang } from '../i18n'

/** Модальне вікно. Відкрите, доки змонтоване. */
export function Modal(props: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  const { title, onClose, children } = props
  const { t } = useLang()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onClose={onClose}
      // Вміст закриває весь діалог, тож сам діалог є ціллю лише для натискання поза ним.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="dialog-body">
        <header>
          <h2 id="modal-title">{title}</h2>
          <button type="button" aria-label={t.close} onClick={() => ref.current?.close()}>
            ✕
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
