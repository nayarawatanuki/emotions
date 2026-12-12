import { ActionButton } from '../../components/ActionButton/ActionButton'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { AccessLayout } from '../../components/AccessLayout/AccessLayout'
import { PasswordField } from '../../components/PasswordField/PasswordField'
import { login } from '../../features/auth/auth-api'
import { passwordError } from '../../features/auth/password-policy'
import { ApiError, requestError } from '../../services/api'

export function Login({ child = false }: { child?: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
  const pending = useRef(false)
  const feedback = useRef<HTMLParagraphElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const username = String(fields.get('username') ?? '')
      .trim()
      .toLowerCase()
    const password = String(fields.get('password') ?? '')
    const invalid = passwordError(password)
    if (
      invalid ||
      !username ||
      Array.from(username).length > 255 ||
      /[\p{Cc}\p{Cs}]/u.test(username)
    ) {
      setError(invalid ?? 'Informe um usuário válido, com até 255 caracteres.')
      requestAnimationFrame(() => feedback.current?.focus())
      return
    }
    pending.current = true
    setBusy(true)
    setError('')
    try {
      await login(username, password, child)
      navigate(child ? '/child' : '/workspace', { replace: true })
    } catch (failure) {
      setError(
        failure instanceof ApiError && [400, 401, 403].includes(failure.status)
          ? child
            ? 'Confira seu usuário e sua senha. Para o primeiro acesso, use o convite entregue pelo profissional.'
            : 'Não foi possível entrar. Confira usuário e senha. Se ainda não ativou sua conta, use o convite recebido da administração.'
          : requestError(failure)
      )
      requestAnimationFrame(() => feedback.current?.focus())
    } finally {
      const input = form.elements.namedItem('password')
      if (input instanceof HTMLInputElement) input.value = ''
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <AccessLayout>
      <p className="eyebrow">{child ? 'Acesso da criança' : 'Acesso profissional e administrativo'}</p>
      <h1>Que bom ter você aqui.</h1>
      <p className="access-description">
        Entre para continuar seu percurso no Emotions.
      </p>
      {location.state?.reason === 'session-ended' && (
        <output className="form-notice">
          Sua sessão terminou. Entre novamente para continuar.
        </output>
      )}
      <form onSubmit={submit} aria-busy={busy}>
        <div className="form-field">
          <label htmlFor="username">Usuário</label>
          <input
            id="username"
            name="username"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={510}
            disabled={busy}
            aria-describedby={error ? 'login-error' : undefined}
          />
        </div>
        <PasswordField
          id="password"
          label="Senha"
          autoComplete="current-password"
          disabled={busy}
          describedBy={error ? 'login-error' : undefined}
        />
        <p
          id="login-error"
          className="form-feedback"
          role="alert"
          ref={feedback}
          tabIndex={-1}
        >
          {error}
        </p>
        <output className="visually-hidden">
          {busy ? 'Conferindo seu acesso.' : ''}
        </output>
        <ActionButton variant="primary" type="submit" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </ActionButton>
      </form>
      <div className="access-help">
        <h2>É seu primeiro acesso?</h2>
        <p>
          {child
            ? 'Peça ajuda ao seu responsável para abrir o convite entregue pelo profissional.'
            : 'Abra o link de ativação entregue pela administração. Se precisar de outro convite, fale com a administração.'}
        </p>
      </div>
      <Link className="access-home-link" to="/">
        Conhecer o Emotions
      </Link>
    </AccessLayout>
  )
}
