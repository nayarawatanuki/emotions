import { useEffect, useId, useRef, type ReactNode } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import './TabGroup.css'

export function TabGroup({
  labelledBy, labels, selected, disabled, onSelect, renderPanel, focusRequest = 0
}: {
  labelledBy: string
  labels: readonly string[]
  selected: number
  disabled: boolean
  onSelect: (index: number) => void
  renderPanel: (tabId: string, focusTab: () => void) => ReactNode
  focusRequest?: number
}) {
  const id = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const focusedRequest = useRef(0)

  useEffect(() => {
    if (disabled || focusRequest === focusedRequest.current) return
    buttons.current[selected]?.focus()
    focusedRequest.current = focusRequest
  }, [disabled, focusRequest, selected])

  return (
    <>
      <div className="tab-group" role="tablist" aria-labelledby={labelledBy}>
        {labels.map((label, index) => (
          <ActionButton key={label} className="tab-group-tab"
            ref={(button) => { buttons.current[index] = button }}
            id={`${id}-tab-${index}`} role="tab"
            aria-controls={`${id}-panel-${index}`} aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1} disabled={disabled}
            onClick={() => onSelect(index)}
            onKeyDown={(event) => {
              let next: number
              switch (event.key) {
                case 'ArrowLeft':
                  next = (index + labels.length - 1) % labels.length
                  break
                case 'ArrowRight':
                  next = (index + 1) % labels.length
                  break
                case 'Home':
                  next = 0
                  break
                case 'End':
                  next = labels.length - 1
                  break
                default:
                  return
              }
              event.preventDefault()
              buttons.current[next]?.focus()
            }}>
            {label}
          </ActionButton>
        ))}
      </div>
      {labels.map((label, index) => {
        const tabId = `${id}-tab-${index}`
        return (
          <div key={label} id={`${id}-panel-${index}`} role="tabpanel" aria-labelledby={tabId} hidden={selected !== index}>
            {selected === index && renderPanel(tabId, () => document.getElementById(tabId)?.focus())}
          </div>
        )
      })}
    </>
  )
}
