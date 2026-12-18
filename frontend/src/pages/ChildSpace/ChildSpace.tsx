import { SessionReauthentication } from '../../components/SessionReauthentication/SessionReauthentication'
import { WorkspaceLayout } from '../../components/WorkspaceLayout/WorkspaceLayout'
import { ChildActivities } from '../../components/ChildActivities/ChildActivities'
import { ChildActivity } from '../../components/ChildActivity/ChildActivity'
import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { confirmLogout } from '../../features/auth/auth-api'
import { useChildSession } from '../../features/auth/useAdultSession'
import type { OpenActivity } from '../../features/activities/activities-api'

export function ChildSpace() {
  const pending = useRef(false)
  const { session, status, refresh, refreshInBackground, end, lock, resume } = useChildSession(pending)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [activity, setActivity] = useState<OpenActivity | null>(null)
  const [returnCount, setReturnCount] = useState(0)
  const navigate = useNavigate()

  function startActivity(opened: OpenActivity) {
    setActivity(opened)
    refreshInBackground()
  }

  function returnToActivities() {
    setReturnCount((count) => count + 1)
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
    const problem = await confirmLogout(session.csrfToken)
    changeBusy(false)
    if (problem) setError(problem)
    else navigate('/child/login', { replace: true })
  }

  if (status === 'anonymous') {
    return <Navigate to="/child/login" replace state={{ reason: 'session-ended' }} />
  }

  return (
    <WorkspaceLayout status={status} onRetry={refresh}
      header={session ? {
        area: 'Área da criança',
        name: session.user.name,
        description: 'Escolha uma atividade para explorar as emoções.',
        busy, error, onSignOut: leave, sessionFocus: true
      } : undefined}
      exercise={session && activity ? {
        onLeave: returnToActivities,
        content: (
          <ChildActivity activity={activity} csrfToken={session.csrfToken} busy={busy}
            onBusyChange={changeBusy} onUnauthorized={lock} onSessionRefresh={refreshInBackground}
            onBack={returnToActivities} />
        )
      } : undefined}
      reauthentication={session && (
        <SessionReauthentication child csrfToken={session.csrfToken} resume={resume} onExit={end} />
      )}>
      {session && (
        <ChildActivities csrfToken={session.csrfToken} disabled={busy || status === 'checking'}
          visible={status === 'ready' && activity === null} onUnauthorized={lock}
          onOpen={startActivity} returnCount={returnCount} />
      )}
    </WorkspaceLayout>
  )
}
