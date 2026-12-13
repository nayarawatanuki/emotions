import { ChildActivityHistory } from '../ChildActivityHistory/ChildActivityHistory'
import { ApiError } from '../../services/api'
import { useEffect, useId, useRef, useState } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import { DirectoryPagination } from '../DirectoryPagination/DirectoryPagination'
import { loadAvailableActivities, openActivity, type OpenActivity } from '../../features/activities/activities-api'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import './AvailableActivities.css'

export function AvailableActivities({
  csrfToken,
  disabled,
  visible,
  onUnauthorized,
  onOpen,
  restoreFocus
}: {
  csrfToken: string
  disabled: boolean
  visible: boolean
  onUnauthorized: () => void
  onOpen: (activity: OpenActivity) => void
  restoreFocus: boolean
}) {
  const title = useId()
  const focusRestored = useRef(false)
  const request = useRef<AbortController | null>(null)
  const feedback = useRef<HTMLParagraphElement>(null)
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => { if (error) feedback.current?.focus() }, [error])
  const { state, heading, page, refresh, previousPage, nextPage } =
    useCursorDirectory({ revision: 0, visible, load: loadAvailableActivities, onUnauthorized })

  useEffect(() => {
    if (!visible || !restoreFocus || focusRestored.current) return
    heading.current?.focus()
    focusRestored.current = true
  }, [heading, restoreFocus, visible])

  async function open(id: string) {
    if (disabled || request.current) return
    const controller = new AbortController()
    request.current = controller
    setError('')
    setOpening(true)
    try {
      const activity = await openActivity(id, csrfToken, controller.signal)
      if (!controller.signal.aborted) onOpen(activity)
    } catch (failure) {
      if (controller.signal.aborted) return
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) onUnauthorized()
      else setError('Não foi possível abrir a atividade. Tente de novo.')
    } finally {
      request.current = null
      if (!controller.signal.aborted) setOpening(false)
    }
  }

  return (
    <>
      <section className="available-activities" aria-labelledby={title}>
        <h2 id={title} ref={heading} tabIndex={-1}>Minhas atividades</h2>
        <output>{opening ? 'Abrindo atividade…' : ''}</output>
        {error && <p role="alert" tabIndex={-1} ref={feedback}>{error}</p>}
        {state.status === 'loading' && <output>Carregando atividades…</output>}
        {state.status === 'error' && (
          <>
            <p role="alert">Não foi possível carregar suas atividades.</p>
            <ActionButton variant="secondary" disabled={disabled} onClick={refresh}>Tentar de novo</ActionButton>
          </>
        )}
        {state.status === 'ready' && (
          <>
            {state.page.items.length === 0 ? (
              <p>Nenhuma atividade disponível por aqui.</p>
            ) : (
              <ul className="available-activity-list">
                {state.page.items.map((item) => (
                  <li key={item.id}>
                    <h3>{item.name}</h3>
                    <ActionButton variant="secondary" disabled={disabled || opening}
                      onClick={() => { void open(item.id) }}>
                      Abrir atividade<span className="visually-hidden"> {item.name}</span>
                    </ActionButton>
                  </li>
                ))}
              </ul>
            )}
            {(page > 1 || state.page.nextCursor !== null) && (
              <DirectoryPagination label="Páginas de atividades" className="available-activity-pagination"
                busy={disabled || opening} page={page} hasNext={state.page.nextCursor !== null}
                onPrevious={previousPage} onNext={nextPage} />
            )}
          </>
        )}
      </section>
      <ChildActivityHistory visible={visible} disabled={disabled || opening} onUnauthorized={onUnauthorized} />
    </>
  )
}
