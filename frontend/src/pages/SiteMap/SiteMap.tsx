import { Link } from 'react-router'
import { AccessLayout } from '../../components/AccessLayout/AccessLayout'

export function SiteMap() {
  return (
    <AccessLayout showSiteMapLink={false}>
      <h1>Mapa do site</h1>
      <nav aria-label="Páginas do Emotions">
        <ul className="site-map-pages">
          <li><Link className="site-map-link" to="/">Página inicial</Link></li>
          <li><Link className="site-map-link" to="/child/login">Acesso da criança</Link></li>
          <li><Link className="site-map-link" to="/login">Acesso profissional e administrativo</Link></li>
        </ul>
      </nav>
      <section aria-labelledby="site-terms">
        <h2 id="site-terms">Termos do Emotions</h2>
        <dl className="site-map-terms">
          <dt>Grau</dt><dd>Informação sobre o grau, quando relatada no acompanhamento.</dd>
          <dt>Arquivar</dt><dd>Tirar um cadastro da lista de ativos mantendo as informações.</dd>
          <dt>Rascunho</dt><dd>Atividade salva pelo profissional que a criança ainda não pode abrir.</dd>
          <dt>Execução</dt><dd>Uma rodada da atividade, com as respostas registradas.</dd>
          <dt>Liberar repetição</dt><dd>Deixar a criança fazer a atividade de novo, mantendo os resultados anteriores.</dd>
          <dt>PDF</dt><dd>Formato de arquivo para salvar e compartilhar o relatório de impressão.</dd>
          <dt>TEA</dt><dd>Transtorno do espectro autista.</dd>
        </dl>
      </section>
    </AccessLayout>
  )
}
