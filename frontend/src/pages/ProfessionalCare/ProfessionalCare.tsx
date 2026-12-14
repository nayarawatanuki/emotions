import { demoMode } from '../../demo/mode'
import { ActivityDirectory } from '../../components/ActivityDirectory/ActivityDirectory'
import { ActionButton } from '../../components/ActionButton/ActionButton'
import { InvitationCard } from '../../components/InvitationCard/InvitationCard'
import type { ActivationInvitation } from '../../features/auth/invitation'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { AdultSession } from '../../features/auth/auth-api'
import { ApiError, requestError } from '../../services/api'
import {
  createChild,
  setChildArchived,
  updateChild,
  uploadChildPhoto,
  loadChild,
  issueChildInvitation,
  type ChildView,
  type CreateChildInput
} from '../../features/children/children-api'
import { ChildEditDialog } from '../../components/ChildEditDialog/ChildEditDialog'
import { ChildForm } from '../../components/ChildForm/ChildForm'
import { ChildDirectory } from '../../components/ChildDirectory/ChildDirectory'
import { ChildPhoto } from '../../components/ChildPhoto/ChildPhoto'
import { ChildDetails } from '../../components/ChildDetails/ChildDetails'
import { ChildArchiveDialog } from '../../components/ChildArchiveDialog/ChildArchiveDialog'
import './ProfessionalCare.css'
export function ProfessionalCare({
  session,
  disabled,
  visible,
  onBusyChange,
  onUnauthorized,
  onSessionRefresh
}: {
  session: AdultSession
  disabled: boolean
  visible: boolean
  onBusyChange: (busy: boolean) => void
  onUnauthorized: () => void
  onSessionRefresh: () => void
}) {
  const [params, setParams] = useSearchParams()
  const childId = params.get('crianca')
  const [archived, setArchived] = useState(false)
  const [archiveRequest, setArchiveRequest] = useState<{
    child: ChildView
    opener: HTMLElement
  } | null>(null)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<ChildView | null>(null)
  const [selectedChild, setDetail] = useState<ChildView | null>(null)
  const detail = selectedChild?.id === childId ? selectedChild : null
  const [readError, setReadError] = useState<{ id: string; message: string } | null>(null)
  const [revision, setRevision] = useState(0)
  const [directoryRefreshKey, setDirectoryRefreshKey] = useState(0)
  const [invitation, setInvitation] = useState<{ childId: string; activation: ActivationInvitation } | null>(null)
  const [error, setError] = useState('')
  const [previousChildId, setPreviousChildId] = useState(childId)
  if (childId !== previousChildId) {
    setPreviousChildId(childId)
    if (selectedChild?.id !== childId) setDetail(null)
    setReadError(null)
    setInvitation(null)
    setEditing(null)
    setArchiveRequest(null)
  }
  const nextFocus = useRef<string | null>(null)
  const editOpener = useRef<HTMLButtonElement | null>(null)
  const reading = !!childId && !detail && readError?.id !== childId

  useEffect(() => {
    if (!visible || !childId || detail || readError?.id === childId) return
    const controller = new AbortController()
    loadChild(childId, controller.signal).then((child) => {
      if (controller.signal.aborted) return
      nextFocus.current = 'close-child-details'
      setDetail(child)
      onSessionRefresh()
    }).catch((failure: unknown) => {
      if (controller.signal.aborted) return
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) {
        onUnauthorized()
        return
      }
      nextFocus.current = 'add-child'
      setReadError({
        id: childId,
        message: failure instanceof ApiError && [400, 404].includes(failure.status)
          ? 'Cadastro indisponível. Selecione uma criança da lista.'
          : requestError(failure)
      })
    })
    return () => controller.abort()
  }, [childId, detail, onSessionRefresh, onUnauthorized, readError, visible])
  useEffect(() => {
    if (!visible || disabled || !nextFocus.current) return
    document.getElementById(nextFocus.current)?.focus()
    nextFocus.current = null
  }, [creating, disabled, editing, detail, reading, visible])
  const pending = useRef(false)
  async function perform<T>(operation: () => Promise<T>): Promise<T> {
    if (pending.current) throw new ApiError(409)
    pending.current = true
    onBusyChange(true)
    try {
      return await operation()
    } catch (failure) {
      if (failure instanceof ApiError && [401, 403].includes(failure.status))
        onUnauthorized()
      throw failure
    } finally {
      pending.current = false
      onBusyChange(false)
    }
  }
  async function create(input: CreateChildInput) {
    const child = await perform(() => createChild(input, session.csrfToken))
    nextFocus.current = 'close-child-details'
    setCreating(false)
    setDetail(child)
    changeChildLink(child.id)
    setRevision((value) => value + 1)
    setError('')
    onSessionRefresh()
  }
  async function save(input: CreateChildInput) {
    if (!editing) return
    const child = await perform(() =>
      updateChild(editing.id, input, editing.revision, session.csrfToken)
    )
    if (detail) setDetail(child)
    cancelEdit()
    setDirectoryRefreshKey((value) => value + 1)
    setError('')
    onSessionRefresh()
  }
  async function reloadEditing() {
    if (!editing) return
    const child = await perform(() => loadChild(editing.id))
    if (child.archived) {
      setRevision((value) => value + 1)
      if (detail) setDetail(child)
      nextFocus.current = detail ? 'close-child-details' : 'add-child'
      setEditing(null)
    } else {
      if (detail) setDetail(child)
      setEditing(child)
    }
    setError('')
    onSessionRefresh()
  }
  async function archive() {
    if (!archiveRequest) return
    setInvitation(null)
    const child = await perform(() =>
      setChildArchived(
        archiveRequest.child,
        !archiveRequest.child.archived,
        session.csrfToken
      )
    )
    setArchiveRequest(null)
    setDetail(child)
    setRevision((value) => value + 1)
    setError('')
    nextFocus.current = 'close-child-details'
    onSessionRefresh()
  }
  async function reloadArchive() {
    if (!archiveRequest) return
    const child = await perform(() => loadChild(archiveRequest.child.id))
    setArchiveRequest(null)
    setDetail(child)
    setRevision((value) => value + 1)
    nextFocus.current = 'close-child-details'
    onSessionRefresh()
  }
  async function savePhoto(child: ChildView, file: File) {
    setDetail(await perform(() => uploadChildPhoto(child, file, session.csrfToken)))
    setRevision((value) => value + 1)
    onSessionRefresh()
  }
  async function reloadPhotoRecord(child: ChildView) {
    setDetail(await perform(() => loadChild(child.id)))
    onSessionRefresh()
  }
  async function invite(child: ChildView) {
    setError('')
    setInvitation(null)
    try {
      const activation = await perform(() => issueChildInvitation(child.id, session.csrfToken, window.location.origin))
      setInvitation({ childId: child.id, activation })
      onSessionRefresh()
    } catch (failure) {
      setError(failure instanceof ApiError && failure.status === 409
        ? 'Só é possível gerar convite para uma conta infantil pendente e com cadastro ativo.'
        : requestError(failure))
    }
  }
  function changeChildLink(id: string | null) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (id) next.set('crianca', id)
      else next.delete('crianca')
      return next
    }, { replace: id === null })
  }

  function select(id: string) {
    setInvitation(null)
    setReadError(null)
    setError('')
    changeChildLink(id)
  }

  function startCreating() {
    if (childId) changeChildLink(null)
    setError('')
    nextFocus.current = 'child-name'
    setCreating(true)
  }

  async function startEditing(id: string, opener: HTMLButtonElement) {
    setError('')
    editOpener.current = opener
    try {
      const child = detail?.id === id ? detail : await perform(() => loadChild(id))
      if (child.archived) throw new ApiError(409)
      setEditing(child)
    } catch (failure) {
      setError(requestError(failure))
      requestAnimationFrame(() => opener.focus())
    }
  }

  function cancelEdit() {
    nextFocus.current = editOpener.current?.id || (detail ? 'close-child-details' : 'add-child')
    setEditing(null)
  }

  const showDirectory = !detail && !creating

  return (
    <div className="professional-care">
      {creating && (
        <ChildForm disabled={disabled} onSubmit={create} onCancel={() => {
          nextFocus.current = 'add-child'
          setCreating(false)
        }} />
      )}
      {editing && (
        <ChildEditDialog child={editing} visible={visible} disabled={disabled}
          onSave={save} onCancel={cancelEdit} onReload={reloadEditing} />
      )}
      <p className="form-feedback" role="alert">
        {error || (readError?.id === childId ? readError?.message : null)}
      </p>
      {reading && (
        <output className="care-status">Consultando cadastro…</output>
      )}
      {detail && !creating && (
        <ChildDetails
          key={detail.id}
          child={detail}
          disabled={disabled || archiveRequest !== null}
          onArchive={demoMode ? undefined : (opener) => setArchiveRequest({ child: detail, opener })}
          onEdit={demoMode ? undefined : (opener) => { void startEditing(detail.id, opener) }}
          onClose={() => {
            setInvitation(null)
            nextFocus.current = 'add-child'
            setDetail(null)
            changeChildLink(null)
          }}
        >
          {!demoMode && !detail.archived && (
            invitation?.childId === detail.id ? (
              <InvitationCard key={invitation.activation.url} activation={invitation.activation}
                child recipient={detail} visible={visible} onDismiss={() => {
                  setInvitation(null)
                  requestAnimationFrame(() => document.getElementById('child-invite')?.focus())
                }} />
            ) : (
              <ActionButton id="child-invite" variant="secondary" disabled={disabled || archiveRequest !== null}
                onClick={() => { void invite(detail) }}>Gerar convite de acesso</ActionButton>
            )
          )}
          {!demoMode && !detail.archived && (
            <ChildPhoto
              child={detail}
              visible={visible}
              disabled={disabled || archiveRequest !== null}
              onUpload={(file) => savePhoto(detail, file)}
              onReload={() => reloadPhotoRecord(detail)}
              onUnauthorized={onUnauthorized}
            />
          )}
          <ActivityDirectory
            childId={detail.id}
            archived={detail.archived}
            csrfToken={session.csrfToken}
            onBusyChange={onBusyChange}
            disabled={disabled || archiveRequest !== null}
            visible={visible}
            onRead={onSessionRefresh}
            onUnauthorized={onUnauthorized}
          />
        </ChildDetails>
      )}
      {archiveRequest && (
        <ChildArchiveDialog
          child={archiveRequest.child}
          visible={visible}
          returnFocus={archiveRequest.opener}
          onConfirm={archive}
          onReload={reloadArchive}
          onCancel={() => setArchiveRequest(null)}
        />
      )}
      <div hidden={!showDirectory}>
        <ChildDirectory
          archived={archived}
          onArchivedChange={setArchived}
          revision={revision}
          refreshKey={directoryRefreshKey}
          busy={disabled || reading || !showDirectory || archiveRequest !== null}
          visible={visible && showDirectory}
          onSelect={select}
          onEdit={startEditing}
          onAdd={startCreating}
          onRead={onSessionRefresh}
          onUnauthorized={onUnauthorized}
        />
      </div>
    </div>
  )
}
