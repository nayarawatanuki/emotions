import type { ReactNode } from 'react'
import type { SessionStatus } from '../../features/auth/useAdultSession'
import { AccessLayout } from '../AccessLayout/AccessLayout'
import { ActionButton } from '../ActionButton/ActionButton'
import { SessionExpiryNotice } from '../SessionExpiryNotice/SessionExpiryNotice'
import './WorkspaceLayout.css'

export function WorkspaceLayout({ status, header, exercise, onRetry, reauthentication, children }: {
  status: Exclude<SessionStatus, 'anonymous'>
  header?: {
    area: string
    name: string
    description: string
    busy: boolean
    error: string
    onSignOut: () => void
    sessionFocus?: boolean
  }
  exercise?: { content: ReactNode; onLeave: () => void }
  onRetry: () => void
  reauthentication: ReactNode
  children: ReactNode
}) {
  const ready = status === 'ready'

  return (
    <AccessLayout wide={!!header} activity={!!exercise} headerAction={exercise && ready ? (
      <ActionButton variant="secondary" disabled={header?.busy} onClick={exercise.onLeave}>
        Sair da atividade
      </ActionButton>
    ) : undefined}>
      {status === 'checking' && (
        <>
          <h1>Preparando seu espaço.</h1>
          <output>Conferindo sua sessão…</output>
        </>
      )}
      {status === 'error' && (
        <>
          <h1>Vamos tentar de novo?</h1>
          <p className="access-description" role="alert">Não foi possível confirmar sua sessão.</p>
          <ActionButton variant="primary" onClick={onRetry}>Tentar novamente</ActionButton>
        </>
      )}
      {header && (
        <div hidden={!ready} data-private-session-hidden={ready ? undefined : ''}>
          {exercise?.content}
          <div hidden={!!exercise}>
            <header className="workspace-header">
              <div className="workspace-heading">
                <div className="workspace-heading-copy">
                  <p className="eyebrow">{header.area}</p>
                  <h1>Olá, {header.name}!</h1>
                  <p className="access-description">{header.description}</p>
                </div>
                <ActionButton variant="secondary" disabled={header.busy} onClick={header.onSignOut}
                  data-session-focus={header.sessionFocus ? '' : undefined}>
                  Sair da conta
                </ActionButton>
              </div>
              <p className="form-feedback" role="alert">{header.error}</p>
              <SessionExpiryNotice />
            </header>
            {children}
          </div>
        </div>
      )}
      {status === 'locked' && reauthentication}
    </AccessLayout>
  )
}
