import { SessionReauthentication } from '../../components/SessionReauthentication/SessionReauthentication'
import { WorkspaceLayout } from '../../components/WorkspaceLayout/WorkspaceLayout'
import { ProfessionalCare } from '../ProfessionalCare/ProfessionalCare'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { confirmLogout } from '../../features/auth/auth-api'
import { useAdultSession } from '../../features/auth/useAdultSession'
import { Administration } from '../Administration/Administration'

export function Workspace() {
  const pending = useRef(false)
  const { session, status, refresh, refreshInBackground, end, lock, resume } = useAdultSession(pending)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const focused = useRef(false)
  useEffect(() => {
    if (status !== 'ready' || focused.current) return
    document.querySelector<HTMLElement>('main [data-session-focus]')?.focus()
    focused.current = true
  }, [status])
  const changeBusy = useCallback((value: boolean) => {
    pending.current = value
    setBusy(value)
  }, [])
  async function leave() {
    if (!session || pending.current || status !== 'ready') return
    changeBusy(true)
    setError('')
    const problem = await confirmLogout(session.csrfToken)
    changeBusy(false)
    if (problem) setError(problem)
    else navigate('/login', { replace: true })
  }
  if (status === 'anonymous')
    return <Navigate to="/login" replace state={{ reason: 'session-ended' }} />
  const administrator = session?.user.role === 'administrator'
  return (
    <WorkspaceLayout status={status} onRetry={refresh}
      header={session ? {
        area: administrator ? 'Administração' : 'Área profissional',
        name: session.user.name,
        description: administrator
          ? 'Cuide dos acessos de quem acompanha cada descoberta.'
          : 'Um espaço para acolher e acompanhar cada percurso.',
        busy, error, onSignOut: leave
      } : undefined}
      reauthentication={session && (
        <SessionReauthentication child={false} csrfToken={session.csrfToken} resume={resume} onExit={end} />
      )}>
      {session && (administrator ? (
        <Administration visible={status === 'ready'} session={session} disabled={busy}
          onBusyChange={changeBusy} onUnauthorized={lock} onSessionRefresh={refreshInBackground} />
      ) : (
        <ProfessionalCare visible={status === 'ready'} session={session} disabled={busy}
          onBusyChange={changeBusy} onUnauthorized={lock} onSessionRefresh={refreshInBackground} />
      ))}
    </WorkspaceLayout>
  )
}
