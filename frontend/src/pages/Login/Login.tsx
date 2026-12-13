import { SignInForm } from '../../components/SignInForm/SignInForm'
import { Link, useLocation, useNavigate } from 'react-router'
import { AccessLayout } from '../../components/AccessLayout/AccessLayout'

export function Login({ child = false }: { child?: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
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
      <SignInForm child={child} onAuthenticated={() => {
        navigate(child ? '/child' : '/workspace', { replace: true })
      }} />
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
