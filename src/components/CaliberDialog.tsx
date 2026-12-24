import type { Caliber } from '../data/schema'
import { serviceYears, typeLabels } from '../labels'
import { Drawing } from './Drawing'
import { Modal } from './Modal'

/** Модальне вікно з кресленням. */
export function CaliberDialog(props: { caliber: Caliber; span: number; onClose: () => void }) {
  const { caliber, span, onClose } = props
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
      <p className="service">
        {serviceYears(caliber)}, {caliber.service.where.uk}
      </p>
      <p>{caliber.description.uk}</p>
    </Modal>
  )
}
