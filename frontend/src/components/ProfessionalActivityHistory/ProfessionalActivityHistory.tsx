import { ActivityReport } from '../ActivityReport/ActivityReport'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import { DirectoryPagination } from '../DirectoryPagination/DirectoryPagination'
import { activityReportPath, loadProfessionalActivityHistory, repeatActivity } from '../../features/activities/activities-api'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import { ApiError, requestError } from '../../services/api'

const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' })

export function ProfessionalActivityHistory({
  childId, activity, csrfToken, disabled, archived, visible, onBusyChange, onUnauthorized, onClose
}: {
  childId: string
  activity: { id: string; name: string; status: string }
  csrfToken: string
  disabled: boolean
  archived: boolean
  visible: boolean
  onBusyChange: (busy: boolean) => void
  onUnauthorized: () => void
  onClose: () => void
}) {
  const title = useId()
  const request = useRef<{ resultId: string; operationId: string } | null>(null)
  const running = useRef(false)
  const printOpener = useRef<HTMLButtonElement>(null)
  const [reportId, setReportId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const load = useCallback(
    (cursor: string | null, signal: AbortSignal) => loadProfessionalActivityHistory(childId, activity.id, cursor, signal),
    [childId, activity.id]
  )
  const { state, heading, page, refresh, previousPage, nextPage } =
    useCursorDirectory({ revision: 0, visible, load, onUnauthorized })
  useEffect(() => { heading.current?.focus() }, [heading])
  const latest = page === 1 && state.status === 'ready' ? state.page.items[0] : undefined

  async function release(resultId: string) {
    if (disabled || running.current) return
    running.current = true
    onBusyChange(true)
    setError('')
    setStatus('Liberando repetição…')
    const input = request.current?.resultId === resultId
      ? request.current
      : { resultId, operationId: crypto.randomUUID() }
    request.current = input
    try {
      await repeatActivity(childId, activity.id, input, csrfToken)
      request.current = null
      setStatus('Repetição liberada.')
      refresh()
    } catch (failure) {
      setStatus('')
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) onUnauthorized()
      else if (failure instanceof ApiError && failure.status === 409) {
        request.current = null
        setError('A situação da atividade mudou. Confira a execução mais recente.')
        refresh()
      } else setError(requestError(failure))
    } finally {
      running.current = false
      onBusyChange(false)
    }
  }

  return (
    <section className="activity-directory" aria-labelledby={title}>
      <h4 id={title} ref={heading} tabIndex={-1}>Histórico de {activity.name}</h4>
      <output>{status}</output>
      {error && <p className="form-feedback" role="alert">{error}</p>}
      {state.status === 'loading' && <output>Carregando histórico…</output>}
      {state.status === 'error' && (
        <>
          <p role="alert">Não foi possível carregar o histórico.</p>
          <ActionButton variant="secondary" disabled={disabled} onClick={refresh}>Tentar novamente</ActionButton>
        </>
      )}
      {state.status === 'ready' && (
        <>
          {state.page.items.length === 0 ? <p>Nenhuma execução nesta página.</p> : (
            <table className="activity-directory-table" aria-labelledby={title}>
              <thead>
                <tr>
                  <th scope="col">Execução</th>
                  <th scope="col">Situação</th>
                  <th scope="col">Tentativas</th>
                  <th scope="col">Tempo</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {state.page.items.map((result) => (
                  <tr key={result.id}>
                    <th scope="row">
                      {result.sequence}
                      {result.completedAt && <time dateTime={result.completedAt}>{date.format(new Date(result.completedAt))}</time>}
                    </th>
                    <td>{result.status === 'ready' ? 'Disponível' : result.status === 'in_progress' ? 'Em andamento' :
                      result.outcome === 'correct' ? 'Concluída com acerto' : 'Concluída sem acerto'}</td>
                    <td>{result.attemptsUsed}</td>
                    <td>{result.durationSeconds} s</td>
                    <td>
                      {result.status === 'completed' && (
                        <ActionButton variant="secondary" className="activity-report-action" disabled={disabled}
                          onClick={(event) => {
                            printOpener.current = event.currentTarget
                            setReportId(result.id)
                          }}>
                          Imprimir relatório<span className="visually-hidden"> da execução {result.sequence}</span>
                        </ActionButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {latest?.status === 'completed' && !archived && activity.status === 'published' && (
            <div>
              <p className="form-hint">Uma nova execução preserva as tentativas anteriores.</p>
              <ActionButton variant="secondary" disabled={disabled} onClick={() => { void release(latest.id) }}>
                Liberar repetição
              </ActionButton>
            </div>
          )}
          {(page > 1 || state.page.nextCursor !== null) && (
            <DirectoryPagination label="Páginas do histórico" className="care-pagination"
              busy={disabled} page={page} hasNext={state.page.nextCursor !== null}
              onPrevious={previousPage} onNext={nextPage} />
          )}
        </>
      )}
      <div><ActionButton variant="secondary" disabled={disabled} onClick={onClose}>Fechar histórico</ActionButton></div>
      {reportId && <ActivityReport path={activityReportPath(childId, activity.id, reportId)}
        onUnauthorized={onUnauthorized} onDismiss={() => {
          setReportId(null)
          requestAnimationFrame(() => printOpener.current?.focus())
        }} />}
    </section>
  )
}
