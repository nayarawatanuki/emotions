import { ActivityDirectory } from '../../components/ActivityDirectory/ActivityDirectory'
import { ActionButton } from '../../components/ActionButton/ActionButton'
import { InvitationCard } from '../../components/InvitationCard/InvitationCard'
import type { ActivationInvitation } from '../../features/auth/invitation'
import { useEffect, useRef, useState } from 'react'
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
  const [archived, setArchived] = useState(false)
  const [archiveRequest, setArchiveRequest] = useState<{
    child: ChildView
    opener: HTMLElement
  } | null>(null)
  const [editing, setEditing] = useState<ChildView | null>(null)
  const [detail, setDetail] = useState<ChildView | null>(null)
  const [revision, setRevision] = useState(0)
  const [invitation, setInvitation] = useState<{ childId: string; activation: ActivationInvitation } | null>(null)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const focusDetail = useRef(false)
  useEffect(() => {
    if (visible && !disabled && focusDetail.current) {
      focusDetail.current = false
      document.getElementById('child-details-title')?.focus()
    }
  }, [visible, disabled, detail])
  const pending = useRef(false)
  const feedback = useRef<HTMLParagraphElement>(null)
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
    setDetail(child)
    setRevision((value) => value + 1)
    setError('')
    onSessionRefresh()
  }
  async function save(input: CreateChildInput) {
    if (!editing) return
    const child = await perform(() =>
      updateChild(editing.id, input, editing.revision, session.csrfToken)
    )
    setDetail(child)
    setEditing(null)
    setRevision((value) => value + 1)
    setError('')
    onSessionRefresh()
  }
  async function reloadEditing() {
    if (!editing) return
    const child = await perform(() => loadChild(editing.id))
    setDetail(child)
    setEditing(null)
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
    focusDetail.current = true
    onSessionRefresh()
  }
  async function reloadArchive() {
    if (!archiveRequest) return
    const child = await perform(() => loadChild(archiveRequest.child.id))
    setArchiveRequest(null)
    setDetail(child)
    setRevision((value) => value + 1)
    focusDetail.current = true
    onSessionRefresh()
  }
  async function savePhoto(child: ChildView, file: File) {
    setDetail(await perform(() => uploadChildPhoto(child, file, session.csrfToken)))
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
      requestAnimationFrame(() => feedback.current?.focus())
    }
  }
  async function select(id: string) {
    setInvitation(null)
    setDetail(null)
    setError('')
    setReading(true)
    try {
      setDetail(await perform(() => loadChild(id)))
      onSessionRefresh()
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 404
          ? 'Não encontramos esse cadastro entre as crianças do seu acompanhamento. Atualize a lista.'
          : requestError(failure)
      )
      requestAnimationFrame(() => feedback.current?.focus())
    } finally {
      setReading(false)
    }
  }
  return (
    <div className="professional-care">
      <ChildForm
        key={editing ? editing.id + editing.revision : 'new'}
        initial={editing ?? undefined}
        disabled={disabled}
        onSubmit={editing ? save : create}
        onCancel={() => setEditing(null)}
        onReload={reloadEditing}
      />
      <p className="form-feedback" role="alert" ref={feedback} tabIndex={-1}>
        {error}
      </p>
      {reading && (
        <output className="care-status">Consultando cadastro…</output>
      )}
      {detail && !editing && (
        <ChildDetails
          key={detail.id}
          child={detail}
          disabled={disabled || archiveRequest !== null}
          onArchive={(opener) => setArchiveRequest({ child: detail, opener })}
          onEdit={() => {
            setInvitation(null)
            setEditing(detail)
            requestAnimationFrame(() =>
              document.getElementById('child-form-title')?.focus()
            )
          }}
          visible={visible}
          onClose={() => {
            setInvitation(null)
            setDetail(null)
            requestAnimationFrame(() =>
              document.getElementById('children-directory-title')?.focus()
            )
          }}
        >
          {!detail.archived && (
            invitation?.childId === detail.id ? (
              <InvitationCard key={invitation.activation.url} activation={invitation.activation}
                child recipient={detail} visible={visible} onDismiss={() => {
                  setInvitation(null)
                  requestAnimationFrame(() => document.getElementById('child-details-title')?.focus())
                }} />
            ) : (
              <ActionButton variant="secondary" disabled={disabled || archiveRequest !== null}
                onClick={() => { void invite(detail) }}>Gerar convite de acesso</ActionButton>
            )
          )}
          {!detail.archived && (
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
      <ChildDirectory
        archived={archived}
        onArchivedChange={setArchived}
        revision={revision}
        busy={disabled || editing !== null || archiveRequest !== null}
        visible={visible}
        onSelect={select}
        onRead={onSessionRefresh}
        onUnauthorized={onUnauthorized}
      />
    </div>
  )
}
