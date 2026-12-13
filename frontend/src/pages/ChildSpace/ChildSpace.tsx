import { SessionReauthentication } from '../../components/SessionReauthentication/SessionReauthentication'
import { SessionExpiryNotice } from '../../components/SessionExpiryNotice/SessionExpiryNotice'
import { AvailableActivities } from '../../components/AvailableActivities/AvailableActivities'
import { ChildActivity } from '../../components/ChildActivity/ChildActivity'
import { ActionButton } from '../../components/ActionButton/ActionButton'
import { useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { AccessLayout } from '../../components/AccessLayout/AccessLayout'
import { logout } from '../../features/auth/auth-api'
import { useChildSession } from '../../features/auth/useAdultSession'
import { requestError } from '../../services/api'
import type { OpenActivity } from '../../features/activities/activities-api'

export function ChildSpace() {
  const pending = useRef(false)
  const { session, status, refresh, end, lock, resume } = useChildSession(pending)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [activity, setActivity] = useState<OpenActivity | null>(null)
  const [hasReturnedToActivities, setHasReturnedToActivities] = useState(false)

  function returnToActivities() {
    setHasReturnedToActivities(true)
    setActivity(null)
  }

  function changeBusy(value: boolean) {
    pending.current = value
    setBusy(value)
  }

  async function leave() {
    if (!session || pending.current) return
    changeBusy(true)
    setError('')
    try {
      await logout(session.csrfToken)
      end()
    } catch (failure) {
      setError(requestError(failure))
    } finally {
      changeBusy(false)
    }
  }

  if (status === 'anonymous') {
    return <Navigate to="/child/login" replace state={{ reason: 'session-ended' }} />
  }

  return (
    <AccessLayout wide activity={activity !== null} headerAction={activity && status === 'ready' ? (
      <ActionButton variant="secondary" disabled={busy} onClick={returnToActivities}>
        Sair da atividade
      </ActionButton>
    ) : undefined}>
      {status === 'error' ? (
        <>
          <h1>Seu espaço</h1>
          <p role="alert">Não foi possível abrir seu espaço.</p>
          <ActionButton variant="primary" onClick={refresh}>Tentar de novo</ActionButton>
        </>
      ) : status === 'checking' ? <output>Carregando seu espaço…</output> : null}
      {session && (
        <div hidden={status !== 'ready'} data-private-session-hidden={status !== 'ready' ? '' : undefined}>
          {activity ? (
            <ChildActivity activity={activity} csrfToken={session.csrfToken} busy={busy}
              onBusyChange={changeBusy} onUnauthorized={lock} onBack={returnToActivities} />
          ) : (
            <>
              <h1>Olá, {session.user.name}!</h1>
              <SessionExpiryNotice />
              <AvailableActivities csrfToken={session.csrfToken} disabled={busy || status === 'checking'} visible={status === 'ready'}
                onUnauthorized={lock} onOpen={setActivity} restoreFocus={hasReturnedToActivities} />
              <ActionButton variant="primary" disabled={busy || status === 'checking'} onClick={leave}>
                {busy ? 'Saindo…' : 'Sair'}
              </ActionButton>
              {error && <p role="alert">{error}</p>}
            </>
          )}
        </div>
      )}
      {status === 'locked' && <SessionReauthentication child resume={resume} onExit={end} />}
    </AccessLayout>
  )
}
