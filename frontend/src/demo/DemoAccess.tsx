import { Link, useNavigate } from 'react-router'
import { AccessLayout } from '../components/AccessLayout/AccessLayout'
import { ActionButton } from '../components/ActionButton/ActionButton'
import { demoProfiles, enterDemo } from './demo-api'

export function DemoAccess({ child = false }: { child?: boolean }) {
  const navigate = useNavigate()
  function enter(profileId?: string) {
    enterDemo(profileId)
    navigate(child ? '/child' : '/workspace')
  }

  return (
    <AccessLayout>
      <p className="eyebrow">Demonstração</p>
      <h1>{child ? 'Escolha um perfil' : 'Acesso profissional'}</h1>
      <p className="access-description">
        Explore o Emotions com dados fictícios.
      </p>
      {child ? (
        <ul className="demo-profiles">
          {demoProfiles.map(({ id, name }) => (
            <li key={id}>
              <ActionButton variant="secondary" onClick={() => enter(id)}>{name}</ActionButton>
            </li>
          ))}
        </ul>
      ) : (
        <ActionButton variant="primary" onClick={() => enter()}>Entrar como profissional</ActionButton>
      )}
      <Link className="access-home-link" to="/">Voltar ao início</Link>
    </AccessLayout>
  )
}
