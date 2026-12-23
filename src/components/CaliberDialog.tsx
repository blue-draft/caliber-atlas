import { useEffect, useRef } from 'react'
import type { Caliber } from '../data/schema'
import { serviceYears, typeLabels } from '../labels'
import { Drawing } from './Drawing'

/** Модальне вікно з кресленням. Відкрите, доки змонтоване. */
export function CaliberDialog(props: { caliber: Caliber; span: number; onClose: () => void }) {
  const { caliber, span, onClose } = props
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="caliber-dialog"
      aria-labelledby="caliber-title"
      onClose={onClose}
      // Вміст закриває весь діалог, тож сам діалог є ціллю лише для натискання поза ним.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="dialog-body">
        <header>
          <h2 id="caliber-title">
            {caliber.name.uk} <small>({typeLabels[caliber.type]})</small>
          </h2>
          <button type="button" aria-label="Закрити" onClick={() => ref.current?.close()}>
            ✕
          </button>
        </header>
        <Drawing caliber={caliber} span={span} />
        <p className="service">
          {serviceYears(caliber)}, {caliber.service.where.uk}
        </p>
        <p>{caliber.description.uk}</p>
      </div>
    </dialog>
  )
}
