import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

export default function Overlay({ title, children, onDismiss, variant = 'drawer' }) {
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    const initial = document.activeElement
    element.showModal()
    element.querySelector('[data-initial-focus]')?.focus()
    return () => {
      element.close()
      if (initial instanceof HTMLElement && initial.isConnected) initial.focus({ preventScroll: true })
    }
  }, [])

  return <dialog
    ref={dialog}
    className={'overlay overlay-' + variant}
    aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); onDismiss() }}
    onClick={(event) => { if (event.target === event.currentTarget) onDismiss() }}
  >
    <div className="overlay-body">
      <header className="overlay-heading">
        <h2 id={titleId}>{title}</h2>
        <button className="icon-button" type="button" aria-label={'Close ' + title} onClick={onDismiss}><X size={20} /></button>
      </header>
      {children}
    </div>
  </dialog>
}
