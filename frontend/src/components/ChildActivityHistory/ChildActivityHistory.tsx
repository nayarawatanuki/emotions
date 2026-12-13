import { useEffect, useId, useRef, useState } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import { ActivityFeedbackDialog } from '../ChildActivity/ActivityFeedbackDialog'
import { DirectoryPagination } from '../DirectoryPagination/DirectoryPagination'
import { loadChildActivityHistory, loadReward, type ActivityFeedback } from '../../features/activities/activities-api'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import { ApiError } from '../../services/api'

const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' })

export function ChildActivityHistory({ visible, disabled, onUnauthorized }: {
  visible: boolean
  disabled: boolean
  onUnauthorized: () => void
}) {
  const title = useId()
  const controller = useRef<AbortController | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const [reward, setReward] = useState<{ activityId: string; feedback: ActivityFeedback } | null>(null)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  const { state, heading, page, refresh, previousPage, nextPage } =
    useCursorDirectory({ revision: 0, visible, load: loadChildActivityHistory, onUnauthorized })
  useEffect(() => () => controller.current?.abort(), [])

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

  return (
    <section className="available-activities" aria-labelledby={title}>
      <h2 id={title} ref={heading} tabIndex={-1}>Atividades concluídas</h2>
      {reading && <output>Abrindo recompensa…</output>}
      {error && <p role="alert">{error}</p>}
      {state.status === 'loading' && <output>Carregando atividades concluídas…</output>}
      {state.status === 'error' && (
        <>
          <p role="alert">Não foi possível carregar suas atividades concluídas.</p>
          <ActionButton variant="secondary" disabled={disabled} onClick={refresh}>Tentar de novo</ActionButton>
        </>
      )}
      {state.status === 'ready' && (
        <>
          {state.page.items.length === 0 ? <p>Nenhuma atividade concluída por aqui.</p> : (
            <ul className="available-activity-list">
              {state.page.items.map((item) => (
                <li key={item.id}>
                  <h3>{item.name}</h3>
                  <time dateTime={item.completedAt}>{date.format(new Date(item.completedAt))}</time>
                  {item.outcome === 'correct' && (
                    <ActionButton variant="secondary" disabled={disabled || reading}
                      onClick={(event) => { void showReward(item.activityId, item.id, event.currentTarget) }}>
                      Ver recompensa<span className="visually-hidden"> de {item.name}</span>
                    </ActionButton>
                  )}
                </li>
              ))}
            </ul>
          )}
          {(page > 1 || state.page.nextCursor !== null) && (
            <DirectoryPagination label="Páginas de atividades concluídas" className="available-activity-pagination"
              busy={disabled || reading} page={page} hasNext={state.page.nextCursor !== null}
              onPrevious={previousPage} onNext={nextPage} />
          )}
        </>
      )}
      {reward && <ActivityFeedbackDialog {...reward} dismissLabel="Fechar recompensa" onDismiss={() => {
        setReward(null)
        requestAnimationFrame(() => opener.current?.focus())
      }} />}
    </section>
  )
}
