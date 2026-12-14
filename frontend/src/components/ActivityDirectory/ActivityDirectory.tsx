import { demoMode } from '../../demo/mode'
import { DataTable } from '../DataTable/DataTable'
import { ProfessionalActivityHistory } from '../ProfessionalActivityHistory/ProfessionalActivityHistory'
import { ApiError, requestError } from '../../services/api'
import { ActivityForm } from '../ActivityForm/ActivityForm'
import { useCallback, useId, useRef, useState } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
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
  const directory = useRef<HTMLElement>(null)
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
  const { state, page, refresh, previousPage, nextPage } =
    useCursorDirectory({ revision: 0, visible, load, onRead, onUnauthorized, onPageFocus: focusDirectoryAction })

  function focusDirectoryAction() {
    (directory.current?.querySelector<HTMLButtonElement>('.data-table button:not(:disabled)') ??
      addButton.current ?? document.getElementById('close-child-details'))?.focus()
  }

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

  async function publish(activityId: string, opener: HTMLButtonElement) {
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
        requestAnimationFrame(() => opener.focus())
      }
    } finally {
      saving.current = false
      onBusyChange(false)
    }
  }

  return (
    <section ref={directory} className="activity-directory" aria-labelledby={titleId}>
      <div className="care-section-heading">
        <h3 id={titleId}>Atividades</h3>
        {!demoMode && !archived && !creating && (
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
          <DataTable pagination={{
            label: 'Páginas de atividades', busy: disabled, page, hasNext: state.page.nextCursor !== null,
            onPrevious: previousPage, onNext: nextPage
          }} labelledBy={titleId} headers={['Atividade', 'Emoção', 'Situação', 'Ação']}
            empty={<p className="form-notice">Nenhuma atividade nesta página.</p>}
            rows={state.page.items.map((item) => ({
              id: item.id,
              cells: [
                item.name,
                item.emotion,
                activityStatusLabels[item.status],
                <>
                  {!archived && item.status === 'draft' && (
                    <ActionButton variant="secondary" disabled={disabled || creating}
                      onClick={(event) => { void publish(item.id, event.currentTarget) }}>
                      Publicar<span className="visually-hidden"> {item.name}</span>
                    </ActionButton>
                  )}
                  {item.status !== 'draft' && (
                    <ActionButton variant="secondary" disabled={disabled || creating}
                      onClick={(event) => { historyOpener.current = event.currentTarget; setHistory(item) }}>
                      Ver histórico<span className="visually-hidden"> de {item.name}</span>
                    </ActionButton>
                  )}
                </>
              ]
            }))} />
        </>
      )}
      {history && <ProfessionalActivityHistory key={history.id} childId={childId} activity={history}
        csrfToken={csrfToken} archived={archived} disabled={disabled} visible={visible}
        onBusyChange={onBusyChange} onUnauthorized={onUnauthorized} onClose={() => {
          setHistory(null)
          requestAnimationFrame(() => {
            if (historyOpener.current?.isConnected) historyOpener.current.focus()
            else focusDirectoryAction()
          })
        }} />}
    </section>
  )
}
