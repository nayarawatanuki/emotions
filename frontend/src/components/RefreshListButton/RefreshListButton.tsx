import { useState, type Ref } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import './RefreshListButton.css'

const label = 'Atualizar lista'

export function RefreshListButton({ ref, disabled, onClick }: {
  ref?: Ref<HTMLButtonElement>
  disabled: boolean
  onClick: () => void
}) {
  const [dismissed, setDismissed] = useState(false)

  return (
    <span className="refresh-list-control" onMouseEnter={() => setDismissed(false)}>
      <ActionButton ref={ref} variant="secondary" className="refresh-list-button"
        aria-label={label} disabled={disabled} onClick={onClick}
        onFocus={() => setDismissed(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setDismissed(true)
        }}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true" focusable="false">
          <path d="M20 7v5h-5M20 12a8 8 0 1 0-2.2 5.5" />
        </svg>
      </ActionButton>
      {!dismissed && <span className="refresh-list-tooltip" aria-hidden="true">{label}</span>}
    </span>
  )
}
