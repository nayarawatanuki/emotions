import { SiteMapLink } from '../SiteMapLink/SiteMapLink'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Brand } from '../Brand/Brand'
import './AccessLayout.css'

export function AccessLayout({
  children,
  wide = false,
  activity = false,
  headerAction,
  showSiteMapLink = true
}: {
  children: ReactNode
  wide?: boolean
  activity?: boolean
  headerAction?: ReactNode
  showSiteMapLink?: boolean
}) {
  return (
    <div className={activity ? 'access-page access-page-activity' : 'access-page'}>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header content-width">
        <Brand />
        {headerAction ?? <Link className="access-home-link" to="/">
          Voltar ao início
        </Link>}
      </header>
      <main
        id="conteudo"
        tabIndex={-1}
        className={`access-main content-width${wide ? ' access-main-wide' : ''}`}
      >
        <section className="access-card">{children}</section>
      </main>
      <footer className="access-footer content-width">
        <span>Emotions · Cada percurso tem seu próprio ritmo.</span>
        {showSiteMapLink && <SiteMapLink />}
      </footer>
    </div>
  )
}
