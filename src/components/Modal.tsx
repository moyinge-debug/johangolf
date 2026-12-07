import type { FormEvent, ReactNode } from 'react'
import { X } from 'lucide-react'

export function Modal({
  title,
  onClose,
  onSubmit,
  children,
  submitLabel = 'Lagre',
  extraActions,
}: {
  title: string
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: ReactNode
  submitLabel?: string
  extraActions?: ReactNode
}) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <form className="modal-card" onSubmit={onSubmit}>
        <div className="modal-heading">
          <h2>{title}</h2>
          <button type="button" className="icon-button" aria-label="Lukk" onClick={onClose}><X size={19} /></button>
        </div>
        <div className="modal-content">{children}</div>
        <div className="modal-actions">
          {extraActions}
          <span className="grow" />
          <button type="button" className="button button-quiet" onClick={onClose}>Avbryt</button>
          <button type="submit" className="button button-primary">{submitLabel}</button>
        </div>
      </form>
    </div>
  )
}

export function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return <label className={`field ${className}`}><span>{label}</span>{children}</label>
}
