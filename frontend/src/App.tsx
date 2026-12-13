import { useEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { Home } from './pages/Home/Home'
import { Login } from './pages/Login/Login'
import { ActivateAccount } from './pages/ActivateAccount/ActivateAccount'
import { SiteMap } from './pages/SiteMap/SiteMap'
import { NotFound } from './pages/NotFound/NotFound'

import { ChildAccess } from './pages/Workspace/ChildAccess'
import { Workspace } from './pages/Workspace/Workspace'

export default function App({
  initialActivationToken
}: {
  initialActivationToken: string | null
}) {
  const [activationToken, setActivationToken] = useState(initialActivationToken)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    document.title =
      pathname === '/'
        ? 'Emotions — cada emoção, uma descoberta'
        : pathname === '/mapa'
          ? 'Mapa do site — Emotions'
          : pathname === '/login' || pathname === '/child/login'
          ? 'Entrar — Emotions'
          : pathname === '/activate-account'
            ? 'Ativar conta — Emotions'
            : (pathname === '/workspace' || pathname === '/child')
              ? 'Meu espaço — Emotions'
              : 'Página não encontrada — Emotions'

    const firstField = document.querySelector<HTMLElement>('main [data-route-focus]')
    if (firstField) {
      firstField.focus()
    } else if (previousPath.current !== pathname) {
      document.getElementById('conteudo')?.focus()
    }
    previousPath.current = pathname
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/mapa" element={<SiteMap />} />
      <Route path="/login" element={<Login />} />
      <Route path="/child/login" element={<Login child />} />
      <Route path="/child" element={<ChildAccess />} />
      <Route
        path="/activate-account"
        element={
          <ActivateAccount
            token={activationToken}
            clearToken={() => setActivationToken(null)}
          />
        }
      />
      <Route path="/workspace" element={<Workspace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
