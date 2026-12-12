import { ActionButton } from '../ActionButton/ActionButton'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import { useCallback, useId, useRef } from 'react'
import {
  loadChildren,
  formatCivilDate
} from '../../features/children/children-api'
const archiveTabs = [
  { archived: false, label: 'Ativas' },
  { archived: true, label: 'Arquivadas' }
] as const

export function ChildDirectory({
  revision,
  archived,
  onArchivedChange,
  busy,
  visible,
  onSelect,
  onRead,
  onUnauthorized
}: {
  revision: number
  archived: boolean
  onArchivedChange: (archived: boolean) => void
  busy: boolean
  visible: boolean
  onSelect: (id: string) => void
  onRead: () => void
  onUnauthorized: () => void
}) {
  const tabsId = useId()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const load = useCallback(
    (cursor: string | null, signal: AbortSignal) =>
      loadChildren(cursor, signal, archived),
    [archived]
  )
  const { state, heading, page, refresh, previousPage, nextPage, reset } =
    useCursorDirectory({ revision, visible, load: load, onRead, onUnauthorized })
  function selectTab(value: boolean) {
    if (archived === value) return
    reset(false)
    onArchivedChange(value)
  }

  const directory = (
    <>
      {state.status === 'loading' ? (
        <output className="care-status">Carregando cadastros…</output>
      ) : state.status === 'error' ? (
        <>
          <p className="form-feedback" role="alert">
            Não conseguimos carregar os cadastros.
          </p>
          <ActionButton
            variant="secondary"
            disabled={busy}
            onClick={refresh}
          >
            Tentar novamente
          </ActionButton>
        </>
      ) : (
        <>
          {state.page.items.length === 0 ? (
            <p className="form-notice">
              {archived
                ? 'Nenhuma criança arquivada nesta página.'
                : 'Nenhuma criança nesta página. Cadastre uma criança acima ou volte à primeira página da lista.'}
            </p>
          ) : (
            <ul className="children-list">
              {state.page.items.map((child) => (
                <li key={child.id}>
                  <div className="child-identity">
                    <h3>{child.name}</h3>
                    <p>Usuário: {child.username}</p>
                    <p>
                      Nascimento:{' '}
                      <time dateTime={child.dateOfBirth}>
                        {formatCivilDate(child.dateOfBirth)}
                      </time>
                    </p>
                    <span className="child-status">
                      {child.archived
                        ? 'Cadastro arquivado'
                        : child.careActive
                          ? 'Acompanhamento ativo'
                          : 'Acompanhamento inativo'}
                    </span>
                  </div>
                  <ActionButton
                    variant="secondary"
                    disabled={busy}
                    onClick={() => onSelect(child.id)}
                  >
                    Ver cadastro
                    <span className="visually-hidden"> de {child.name}</span>
                  </ActionButton>
                </li>
              ))}
            </ul>
          )}
          <nav className="care-pagination" aria-label="Páginas de crianças">
            <ActionButton
              variant="secondary"
              disabled={busy || page === 1}
              onClick={previousPage}
            >
              Página anterior
            </ActionButton>
            <span>Página {page}</span>
            <ActionButton
              variant="secondary"
              disabled={busy || !state.page.nextCursor}
              onClick={nextPage}
            >
              Próxima página
            </ActionButton>
          </nav>
        </>
      )}
    </>
  )

  return (
    <section className="care-panel" aria-labelledby="children-directory-title">
      <div className="care-section-heading">
        <div>
          <p className="eyebrow">Percursos que você acompanha</p>
          <h2 ref={heading} tabIndex={-1} id="children-directory-title">
            Crianças
          </h2>
        </div>
        <ActionButton
          variant="secondary"
          disabled={busy || state.status === 'loading'}
          onClick={refresh}
        >
          Atualizar lista
        </ActionButton>
      </div>
      <div className="care-directory-tabs" role="tablist" aria-label="Cadastros de crianças">
        {archiveTabs.map((tab, index) => (
          <ActionButton
            key={tab.label}
            ref={(element) => { tabs.current[index] = element }}
            id={`${tabsId}-tab-${index}`}
            type="button"
            variant="secondary"
            role="tab"
            aria-selected={archived === tab.archived}
            aria-controls={`${tabsId}-panel-${index}`}
            tabIndex={archived === tab.archived ? 0 : -1}
            disabled={busy}
            onClick={() => selectTab(tab.archived)}
            onKeyDown={(event) => {
              let next: number
              switch (event.key) {
                case 'ArrowLeft':
                case 'ArrowRight':
                  next = 1 - index
                  break
                case 'Home':
                  next = 0
                  break
                case 'End':
                  next = archiveTabs.length - 1
                  break
                default:
                  return
              }
              event.preventDefault()
              tabs.current[next]?.focus()
            }}
          >
            {tab.label}
          </ActionButton>
        ))}
      </div>
      {archiveTabs.map((tab, index) => (
        <div
          key={tab.label}
          id={`${tabsId}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${tabsId}-tab-${index}`}
          hidden={archived !== tab.archived}
          tabIndex={0}
        >
          {archived === tab.archived && directory}
        </div>
      ))}
    </section>
  )
}
