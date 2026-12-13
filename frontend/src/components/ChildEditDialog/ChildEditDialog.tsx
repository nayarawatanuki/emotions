import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { ChildView, CreateChildInput } from '../../features/children/children-api'
import { ChildForm } from '../ChildForm/ChildForm'
import './ChildEditDialog.css'

export function ChildEditDialog({ child, visible, disabled, onSave, onCancel, onReload }: {
  child: ChildView
  visible: boolean
  disabled: boolean
  onSave: (input: CreateChildInput) => Promise<void>
  onCancel: () => void
  onReload: () => Promise<void>
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    if (!visible) return
    const element = dialog.current
    element?.showModal()
    return () => { element?.close() }
  }, [visible])

  useLayoutEffect(() => {
    if (visible) dialog.current?.querySelector<HTMLInputElement>('[name=name]')?.focus()
  }, [child.revision, visible])

  return createPortal(
    <dialog className="child-edit-dialog" ref={dialog} aria-labelledby="child-form-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!disabled) onCancel()
      }}>
      <ChildForm key={child.revision} initial={child} disabled={disabled}
        onSubmit={onSave} onCancel={onCancel} onReload={onReload} />
    </dialog>,
    document.body
  )
}
