import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import { PasswordField } from '../PasswordField/PasswordField'
import { login, type AdultSession, type ChildSession } from '../../features/auth/auth-api'
import { passwordError } from '../../features/auth/password-policy'
import { ApiError, requestError } from '../../services/api'

export function SignInForm({ child, onAuthenticated, onDiscard }: {
  child: boolean
  onAuthenticated: (session: AdultSession | ChildSession) => void | Promise<string | void>
  onDiscard?: () => Promise<string | undefined>
}) {
  const id = useId()
  const usernameId = id + '-username'
  const passwordId = id + '-password'
  const feedbackId = id + '-error'
  const pending = useRef(false)
  const focusWhenReady = useRef<HTMLElement | null>(null)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (busy) return
    focusWhenReady.current?.focus()
    focusWhenReady.current = null
  }, [busy])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const input = form.elements.namedItem(passwordId) as HTMLInputElement
    const fields = new FormData(form)
    const username = String(fields.get('username') ?? '')
      .trim()
      .toLowerCase()
    const password = String(fields.get(passwordId) ?? '')
    const invalid = passwordError(password)
    if (
      invalid ||
      !username ||
      Array.from(username).length > 255 ||
      /[\p{Cc}\p{Cs}]/u.test(username)
    ) {
      setError(invalid ?? 'Informe um usuário válido, com até 255 caracteres.')
      return
    }
    pending.current = true
    setBusy(true)
    setError('')
    try {
      const problem = await onAuthenticated(await login(username, password, child))
      if (problem) {
        setError(problem)
        focusWhenReady.current = input
      }
    } catch (failure) {
      focusWhenReady.current = input
      setError(
        failure instanceof ApiError && [400, 401, 403].includes(failure.status)
          ? child
            ? 'Confira seu usuário e sua senha. Para o primeiro acesso, use o convite entregue pelo profissional.'
            : 'Não foi possível entrar. Confira usuário e senha. Se ainda não ativou sua conta, use o convite recebido da administração.'
          : requestError(failure)
      )
    } finally {
      input.value = ''
      pending.current = false
      setBusy(false)
    }
  }

  async function discard(button: HTMLButtonElement) {
    if (!onDiscard || pending.current) return
    pending.current = true
    setBusy(true)
    setLeaving(true)
    setError('')
    const problem = await onDiscard()
    pending.current = false
    setLeaving(false)
    setBusy(false)
    if (problem) {
      setError(problem)
      focusWhenReady.current = button
    }
  }

  return (
    <form onSubmit={submit} aria-busy={busy}>
      <div className="form-field">
        <label htmlFor={usernameId}>Usuário</label>
        <input
          id={usernameId}
          name="username"
          data-route-focus=""
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={510}
          disabled={busy}
          aria-describedby={error ? feedbackId : undefined}
        />
      </div>
      <PasswordField
        id={passwordId}
        label="Senha"
        autoComplete="current-password"
        disabled={busy}
        describedBy={error ? feedbackId : undefined}
      />
      <p
        id={feedbackId}
        className="form-feedback"
        role="alert"
      >
        {error}
      </p>
      <output className="visually-hidden">
        {leaving ? 'Encerrando sua sessão.' : busy ? 'Conferindo seu acesso.' : ''}
      </output>
      <ActionButton variant="primary" type="submit" disabled={busy}>
        {busy && !leaving ? 'Entrando…' : 'Entrar'}
      </ActionButton>
      {onDiscard && (
        <ActionButton className="sign-in-discard" variant="secondary" disabled={busy}
          onClick={(event) => { void discard(event.currentTarget) }}>
          {leaving ? 'Saindo…' : 'Descartar trabalho e sair'}
        </ActionButton>
      )}
    </form>
  )
}
