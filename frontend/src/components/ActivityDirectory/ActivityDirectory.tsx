import { ProfessionalActivityHistory } from '../ProfessionalActivityHistory/ProfessionalActivityHistory'
import { ApiError, requestError } from '../../services/api'
import { ActivityForm } from '../ActivityForm/ActivityForm'
import { useCallback, useId, useRef, useState } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import { DirectoryPagination } from '../DirectoryPagination/DirectoryPagination'
import { activityStatusLabels, createActivity, loadActivities, publishActivity } from '../../features/activities/activities-api'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import './ActivityDirectory.css'

export function ActivityDirectory({
  childId,
  archived,
  csrfToken,
  onBusyChange,
  disabled,
  visible,
  onRead,
  onUnauthorized
}: {
  childId: string
  archived: boolean
  csrfToken: string
  onBusyChange: (busy: boolean) => void
  disabled: boolean
  visible: boolean
  onRead: () => void
  onUnauthorized: () => void
}) {
  const titleId = useId()
  const addButton = useRef<HTMLButtonElement>(null)
  const saving = useRef(false)
  const creationOperation = useRef<string | null>(null)
  const historyOpener = useRef<HTMLButtonElement>(null)
  const [history, setHistory] = useState<{ id: string; name: string; status: string } | null>(null)
  const [creating, setCreating] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [publishError, setPublishError] = useState('')
  const load = useCallback(
    (cursor: string | null, signal: AbortSignal) => loadActivities(childId, cursor, signal),
    [childId]
  )
  const { state, heading, page, refresh, previousPage, nextPage } =
    useCursorDirectory({ revision: 0, visible, load, onRead, onUnauthorized })

  function closeForm() {
    creationOperation.current = null
    setCreating(false)
    setError('')
    requestAnimationFrame(() => addButton.current?.focus())
  }

  async function save(form: FormData) {
    if (disabled || saving.current) return
    saving.current = true
    onBusyChange(true)
    setError('')
    setStatus('Salvando atividade…')
    try {
      creationOperation.current ??= crypto.randomUUID()
      form.set('operationId', creationOperation.current)
      await createActivity(childId, form, csrfToken)
      creationOperation.current = null
      setCreating(false)
      refresh()
      setStatus('Atividade salva como rascunho.')
    } catch (failure) {
      setStatus('')
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) {
        onUnauthorized()
      } else if (failure instanceof ApiError && failure.status === 409) {
        setError('A ficha foi arquivada. Reabra a ficha antes de criar uma atividade.')
      } else if (failure instanceof ApiError && [400, 413, 415].includes(failure.status)) {
        setError('Confira os campos e envie imagens JPEG, PNG ou WebP de até 5 MB.')
      } else {
        setError(requestError(failure))
      }
    } finally {
      saving.current = false
      onBusyChange(false)
    }
  }

  async function publish(activityId: string) {
    if (disabled || saving.current) return
    saving.current = true
    onBusyChange(true)
    setPublishError('')
    setStatus('Publicando atividade…')
    try {
      const activity = await publishActivity(childId, activityId, csrfToken)
      setStatus(`${activity.name} foi publicada.`)
      refresh()
    } catch (failure) {
      setStatus('')
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) {
        onUnauthorized()
      } else {
        setPublishError(failure instanceof ApiError && failure.status === 409
          ? 'Não foi possível publicar esta atividade. Confira se a ficha está ativa e o cadastro da atividade está completo.'
          : requestError(failure))
        requestAnimationFrame(() => heading.current?.focus())
      }
    } finally {
      saving.current = false
      onBusyChange(false)
    }
  }

  return (
    <section className="activity-directory" aria-labelledby={titleId}>
      <div className="care-section-heading">
        <h3 id={titleId} ref={heading} tabIndex={-1}>Atividades</h3>
        {!archived && !creating && (
          <ActionButton ref={addButton} variant="primary" className="care-primary" disabled={disabled}
            onClick={() => { setStatus(''); setCreating(true) }}>
            Criar atividade
          </ActionButton>
        )}
      </div>
      <output>{status}</output>
      {publishError && <p className="form-feedback" role="alert">{publishError}</p>}
      {creating && <ActivityForm disabled={disabled} error={error} onCancel={closeForm}
        onSave={(form) => { void save(form) }} />}
      {state.status === 'loading' && <output>Carregando atividades…</output>}
      {state.status === 'error' && (
        <>
          <p className="form-feedback" role="alert">Não foi possível carregar as atividades.</p>
          <ActionButton variant="secondary" disabled={disabled} onClick={refresh}>
            Tentar novamente
          </ActionButton>
        </>
      )}
      {state.status === 'ready' && (
        <>
          {state.page.items.length ? (
            <table className="activity-directory-table" aria-labelledby={titleId}>
              <thead>
                <tr>
                  <th scope="col">Atividade</th>
                  <th scope="col">Emoção</th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                {state.page.items.map((item) => (
                  <tr key={item.id}>
                    <th scope="row">{item.name}</th>
                    <td>{item.emotion}</td>
                    <td>
                      <span>{activityStatusLabels[item.status]}</span>
                      {!archived && item.status === 'draft' && (
                        <ActionButton variant="secondary" className="activity-row-action"
                          disabled={disabled || creating} onClick={() => { void publish(item.id) }}>
                          Publicar<span className="visually-hidden"> {item.name}</span>
                        </ActionButton>
                      )}
                      {item.status !== 'draft' && (
                        <ActionButton variant="secondary" className="activity-row-action" disabled={disabled || creating}
                          onClick={(event) => { historyOpener.current = event.currentTarget; setHistory(item) }}>
                          Ver histórico<span className="visually-hidden"> de {item.name}</span>
                        </ActionButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="form-notice">Nenhuma atividade nesta página.</p>
          )}
          {(page > 1 || state.page.nextCursor !== null) && (
            <DirectoryPagination
              label="Páginas de atividades"
              className="care-pagination"
              busy={disabled}
              page={page}
              hasNext={state.page.nextCursor !== null}
              onPrevious={previousPage}
              onNext={nextPage}
            />
          )}
        </>
      )}
      {history && <ProfessionalActivityHistory key={history.id} childId={childId} activity={history}
        csrfToken={csrfToken} archived={archived} disabled={disabled} visible={visible}
        onBusyChange={onBusyChange} onUnauthorized={onUnauthorized} onClose={() => {
          setHistory(null)
          requestAnimationFrame(() => (historyOpener.current?.isConnected ? historyOpener.current : heading.current)?.focus())
        }} />}
    </section>
  )
}
