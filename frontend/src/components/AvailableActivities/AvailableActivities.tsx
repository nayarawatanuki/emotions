import { ChildActivityTable } from '../ChildActivityTable/ChildActivityTable'
import { ApiError } from '../../services/api'
import { useEffect, useRef, useState } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import { loadAvailableActivities, openActivity, type OpenActivity } from '../../features/activities/activities-api'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'

export function AvailableActivities({
  csrfToken,
  disabled,
  visible,
  onUnauthorized,
  onOpen,
  labelledBy,
  refreshKey,
  focusTab
}: {
  csrfToken: string
  disabled: boolean
  visible: boolean
  onUnauthorized: () => void
  onOpen: (activity: OpenActivity) => void
  focusTab: () => void
  labelledBy: string
  refreshKey: number
}) {
  const request = useRef<AbortController | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => { if (error) opener.current?.focus() }, [error])
  const panel = useRef<HTMLDivElement>(null)
  const { state, page, refresh, previousPage, nextPage } =
    useCursorDirectory({ revision: 0, refreshKey, visible, load: loadAvailableActivities, onUnauthorized, onPageFocus: focusPageAction })

  async function open(id: string, button: HTMLButtonElement) {
    if (disabled || request.current) return
    const controller = new AbortController()
    request.current = controller
    opener.current = button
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

  function focusPageAction() {
    const action = panel.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')
    if (action) action.focus()
    else focusTab()
  }

  const displayedPage = state.status === 'ready' ? state.page : state.status === 'loading' ? state.previous : undefined
  const loading = state.status === 'loading'
  const hasNext = displayedPage?.nextCursor != null

  return (
    <div className="child-activity-panel" ref={panel}>
      <output>{opening ? 'Abrindo atividade…' : ''}</output>
      {error && <p role="alert">{error}</p>}
      {loading && !displayedPage && <output>Carregando atividades…</output>}
      {state.status === 'error' && (
        <>
          <p role="alert">Não foi possível carregar suas atividades.</p>
          <ActionButton variant="secondary" disabled={disabled} onClick={refresh}>Tentar de novo</ActionButton>
        </>
      )}
      {displayedPage && (
        <ChildActivityTable pagination={{
            label: 'Páginas de atividades', busy: disabled || opening || loading, page, hasNext: hasNext,
            onPrevious: previousPage, onNext: nextPage
          }} labelledBy={labelledBy} busy={loading} empty="Nenhuma atividade disponível por aqui." rows={displayedPage.items.map((item) => ({
          id: item.id,
          name: item.name,
          status: item.status === 'in_progress' ? 'Em andamento' : 'Disponível',
          action: (
            <ActionButton variant="secondary" disabled={disabled || opening || loading}
              onClick={(event) => { void open(item.id, event.currentTarget) }}>
              {item.status === 'in_progress' ? 'Continuar' : 'Começar'}
              <span className="visually-hidden"> {item.name}</span>
            </ActionButton>
          )
        }))} />
      )}
    </div>
  )
}
