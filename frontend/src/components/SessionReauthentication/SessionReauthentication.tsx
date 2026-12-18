import { useId, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { SignInForm } from '../SignInForm/SignInForm'
import { confirmLogout, logout, type AdultSession, type ChildSession } from '../../features/auth/auth-api'
import './SessionReauthentication.css'

export function SessionReauthentication({ child, csrfToken, resume, onExit }: {
  child: boolean
  csrfToken: string
  resume: (session: AdultSession | ChildSession) => boolean
  onExit: () => void
}) {
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    element?.querySelector<HTMLInputElement>('[name=username]')?.focus()
    return () => { element?.close() }
  }, [])

  async function discard() {
    const problem = await confirmLogout(csrfToken)
    if (problem) return problem
    onExit()
  }

  return createPortal(
    <dialog className="session-reauthentication" ref={dialog} aria-labelledby={title}
      onCancel={(event) => event.preventDefault()}>
      <h1 id={title}>Entre novamente</h1>
      <p>Use a mesma conta para continuar de onde parou.</p>
      <SignInForm child={child} onDiscard={discard} onAuthenticated={async (session) => {
        if (resume(session)) return
        try {
          await logout(session.csrfToken)
        } catch {
          return 'Não conseguimos encerrar o outro acesso. A área anterior continua bloqueada.'
        }
        return 'Use a conta que estava neste espaço para continuar.'
      }} />
    </dialog>,
    document.body
  )
}
