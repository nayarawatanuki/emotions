import { demoMode } from '../../demo/mode'
import { WorkspacePanel } from '../WorkspacePanel/WorkspacePanel'
import { DataTable } from '../DataTable/DataTable'
import { ChildThumbnail } from '../ChildPhoto/ChildThumbnail'
import { RefreshListButton } from '../RefreshListButton/RefreshListButton'
import { ActionButton } from '../ActionButton/ActionButton'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import { useCallback, useRef } from 'react'
import { TabGroup } from '../TabGroup/TabGroup'
import {
  loadChildren,
  formatCivilDate
} from '../../features/children/children-api'
const archiveTabs = ['Ativas', 'Arquivadas'] as const

export function ChildDirectory({
  revision,
  refreshKey,
  archived,
  onArchivedChange,
  busy,
  visible,
  onSelect,
  onEdit,
  onAdd,
  onRead,
  onUnauthorized
}: {
  revision: number
  refreshKey: number
  archived: boolean
  onArchivedChange: (archived: boolean) => void
  busy: boolean
  visible: boolean
  onSelect: (id: string) => void
  onEdit: (id: string, opener: HTMLButtonElement) => void
  onAdd: () => void
  onRead: () => void
  onUnauthorized: () => void
}) {
  const updateButton = useRef<HTMLButtonElement>(null)
  const load = useCallback(
    (cursor: string | null, signal: AbortSignal) =>
      loadChildren(cursor, signal, archived),
    [archived]
  )
  const { state, page, refresh, previousPage, nextPage, reset } =
    useCursorDirectory({ revision, refreshKey, visible, load, onRead, onUnauthorized, onPageFocus: () => updateButton.current?.focus() })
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
          <DataTable pagination={{
            label: 'Páginas de crianças', busy: busy, page, hasNext: state.page.nextCursor !== null,
            onPrevious: previousPage, onNext: nextPage
          }} labelledBy="children-directory-title" headers={['Criança', 'Acompanhamento', 'Ações']}
            empty={<p className="form-notice">
              {archived ? 'Nenhuma criança arquivada nesta página.' : 'Nenhuma criança nesta página.'}
            </p>}
            rows={state.page.items.map((child) => ({
              id: child.id,
              cells: [
                <div key="identity" className="child-directory-identity">
                  <ChildThumbnail key={`${child.id}-${revision}`} child={child} />
                  <div>
                    {child.name}
                    <div className="child-directory-meta">Usuário: {child.username}</div>
                    <div className="child-directory-meta">
                      Nascimento: <time dateTime={child.dateOfBirth}>{formatCivilDate(child.dateOfBirth)}</time>
                    </div>
                  </div>
                </div>,
                <div key="care">
                  <span>{child.archived ? 'Arquivado' : child.careActive ? 'Ativo' : 'Inativo'}</span>
                  <div className="child-directory-meta">Grau: {child.reportedGrade || 'Não informado'}</div>
                  <div className="child-directory-meta">Responsável: {child.guardianName || 'Não informado'}</div>
                </div>,
                <div key="actions" className="child-directory-actions">
                  <ActionButton variant="secondary" disabled={busy} onClick={() => onSelect(child.id)}>
                    Ver cadastro<span className="visually-hidden"> de {child.name}</span>
                  </ActionButton>
                  {!demoMode && !child.archived && (
                    <ActionButton id={`edit-child-${child.id}`} variant="secondary" disabled={busy}
                      onClick={(event) => onEdit(child.id, event.currentTarget)}>
                      Editar<span className="visually-hidden"> cadastro de {child.name}</span>
                    </ActionButton>
                  )}
                </div>
              ]
            }))} />
        </>
      )}
    </>
  )

  return (
    <WorkspacePanel labelledBy="children-directory-title">
      <div className="care-section-heading">
        <div>
          <p className="eyebrow">Percursos que você acompanha</p>
          <h2 id="children-directory-title">
            Crianças
          </h2>
        </div>
        <div className="care-directory-actions">
          <RefreshListButton data-session-focus={demoMode ? true : undefined} ref={updateButton} disabled={busy || state.status === 'loading'} onClick={refresh} />
          {!demoMode && <ActionButton id="add-child" data-session-focus variant="primary" className="care-primary" disabled={busy} onClick={onAdd}>
            Adicionar criança
          </ActionButton>}
        </div>
      </div>
      <TabGroup labelledBy="children-directory-title" labels={archiveTabs} selected={archived ? 1 : 0}
        disabled={busy} onSelect={(index) => selectTab(index === 1)} renderPanel={() => directory} />
    </WorkspacePanel>
  )
}
