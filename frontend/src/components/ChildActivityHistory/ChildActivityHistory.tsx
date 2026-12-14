import { useEffect, useRef, useState } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import { ActivityFeedbackDialog } from '../ChildActivity/ActivityFeedbackDialog'
import { loadChildActivityHistory, loadReward, type ActivityFeedback } from '../../features/activities/activities-api'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import { ApiError } from '../../services/api'

import { ChildActivityTable } from '../ChildActivityTable/ChildActivityTable'

export function ChildActivityHistory({ visible, disabled, onUnauthorized, labelledBy, focusTab }: {
  focusTab: () => void
  labelledBy: string
  visible: boolean
  disabled: boolean
  onUnauthorized: () => void
}) {
  const controller = useRef<AbortController | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [reward, setReward] = useState<{ activityId: string; feedback: ActivityFeedback } | null>(null)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const { state, page, refresh, previousPage, nextPage } =
    useCursorDirectory({ revision: 0, visible, load: loadChildActivityHistory, onUnauthorized, onPageFocus: focusPageAction })
  useEffect(() => () => controller.current?.abort(), [])

  useEffect(() => { if (error) opener.current?.focus() }, [error])

  async function showReward(activityId: string, resultId: string, button: HTMLButtonElement) {
    if (disabled || controller.current) return
    const request = new AbortController()
    controller.current = request
    opener.current = button
    setReading(true)
    setError('')
    try {
      const feedback = await loadReward(activityId, resultId, request.signal)
      if (!request.signal.aborted) setReward({ activityId, feedback })
    } catch (failure) {
      if (request.signal.aborted) return
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) onUnauthorized()
      else setError('Não foi possível abrir a recompensa. Tente de novo.')
    } finally {
      controller.current = null
      if (!request.signal.aborted) setReading(false)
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
      {reading && <output>Abrindo recompensa…</output>}
      {error && <p role="alert">{error}</p>}
      {loading && !displayedPage && <output>Carregando atividades concluídas…</output>}
      {state.status === 'error' && (
        <>
          <p role="alert">Não foi possível carregar suas atividades concluídas.</p>
          <ActionButton variant="secondary" disabled={disabled} onClick={refresh}>Tentar de novo</ActionButton>
        </>
      )}
      {displayedPage && (
        <ChildActivityTable pagination={{
            label: 'Páginas de atividades concluídas', busy: disabled || reading || loading, page, hasNext: hasNext,
            onPrevious: previousPage, onNext: nextPage
          }} labelledBy={labelledBy} busy={loading} empty="Nenhuma atividade concluída por aqui." rows={displayedPage.items.map((item) => ({
          id: item.id,
          name: item.name,
          status: 'Concluída',
          action: item.outcome === 'correct' ? (
            <ActionButton variant="secondary" disabled={disabled || reading || loading}
              onClick={(event) => { void showReward(item.activityId, item.id, event.currentTarget) }}>
              Ver recompensa<span className="visually-hidden"> de {item.name}</span>
            </ActionButton>
          ) : 'Sem recompensa'
        }))} />
      )}
      {reward && <ActivityFeedbackDialog {...reward} replay dismissLabel="Fechar recompensa" onDismiss={() => {
        setReward(null)
        requestAnimationFrame(() => opener.current?.focus())
      }} />}
    </div>
  )
}
