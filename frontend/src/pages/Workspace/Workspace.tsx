import { SessionReauthentication } from '../../components/SessionReauthentication/SessionReauthentication'
import { SessionExpiryNotice } from '../../components/SessionExpiryNotice/SessionExpiryNotice'
import { ActionButton } from '../../components/ActionButton/ActionButton'
import { ProfessionalCare } from '../ProfessionalCare/ProfessionalCare'
import './Workspace.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AccessLayout } from '../../components/AccessLayout/AccessLayout'
import { logout } from '../../features/auth/auth-api'
import { useAdultSession } from '../../features/auth/useAdultSession'
import { Administration } from '../Administration/Administration'
import { ApiError, requestError } from '../../services/api'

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
    try {
      await logout(session.csrfToken)
      navigate('/login', { replace: true })
    } catch (failure) {
      if (failure instanceof ApiError && [401, 403].includes(failure.status))
        end()
      else
        setError(
          requestError(failure) +
            ' Sua saída ainda não foi confirmada. Tente novamente.'
        )
    } finally {
      changeBusy(false)
    }
  }
  if (status === 'anonymous')
    return <Navigate to="/login" replace state={{ reason: 'session-ended' }} />
  return (
    <AccessLayout wide={session !== null}>
      {status === 'checking' && (
        <div>
          <h1>Preparando seu espaço.</h1>
          <output>Conferindo sua sessão…</output>
        </div>
      )}
      {status === 'error' && (
        <div>
          <h1>Vamos tentar de novo?</h1>
          <p className="access-description" role="alert">
            Não conseguimos conferir sua sessão. Seu acesso precisa ser
            confirmado para continuar.
          </p>
          <ActionButton variant="primary" onClick={refresh}>
            Tentar novamente
          </ActionButton>
        </div>
      )}
      {session && (
        <div hidden={status !== 'ready'} data-private-session-hidden={status !== 'ready' ? '' : undefined}>
          <p className="eyebrow">
            {session.user.role === 'administrator'
              ? 'Administração'
              : 'Área profissional'}
          </p>
          <div className="workspace-heading">
            <div>
              <h1>Olá, {session.user.name}.</h1>
              <p className="access-description">
                {session.user.role === 'administrator'
                  ? 'Cuide dos acessos de quem acompanha cada descoberta.'
                  : 'Um espaço para acolher e acompanhar cada percurso.'}
              </p>
            </div>
            <ActionButton
              variant="secondary"
              onClick={leave}
              disabled={busy}
            >
              {busy ? 'Aguarde…' : 'Sair da conta'}
            </ActionButton>
          </div>
          <p className="form-feedback" role="alert">
            {error}
          </p>
          <SessionExpiryNotice />
          {session.user.role === 'administrator' ? (
            <Administration
              visible={status === 'ready'}
              session={session}
              disabled={busy}
              onBusyChange={changeBusy}
              onUnauthorized={lock}
              onSessionRefresh={refreshInBackground}
            />
          ) : (
            <ProfessionalCare
              visible={status === 'ready'}
              session={session}
              disabled={busy}
              onBusyChange={changeBusy}
              onUnauthorized={lock}
              onSessionRefresh={refreshInBackground}
            />
          )}
        </div>
      )}
      {status === 'locked' && <SessionReauthentication child={false} resume={resume} onExit={end} />}
    </AccessLayout>
  )
}
