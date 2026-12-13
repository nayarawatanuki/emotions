import { WorkspacePanel } from '../WorkspacePanel/WorkspacePanel'
import { ActionButton } from '../ActionButton/ActionButton'
import type { ReactNode } from 'react'
import {
  formatCivilDate,
  type ChildView
} from '../../features/children/children-api'
export function ChildDetails({
  child,
  children,
  onClose,
  onEdit,
  onArchive,
  disabled = false
}: {
  disabled?: boolean
  onEdit?: (opener: HTMLButtonElement) => void
  onArchive?: (opener: HTMLElement) => void
  children?: ReactNode
  child: ChildView
  onClose: () => void
}) {
  return (
    <WorkspacePanel className="child-details" labelledBy="child-details-title">
      <p className="eyebrow">Informações do acompanhamento</p>
      <h2 id="child-details-title">
        {child.name}
      </h2>
      {child.archived && <p className="form-notice">Cadastro arquivado.</p>}
      <dl>
        <div>
          <dt>Usuário reservado</dt>
          <dd>{child.username}</dd>
        </div>
        <div>
          <dt>Nascimento</dt>
          <dd>
            <time dateTime={child.dateOfBirth}>
              {formatCivilDate(child.dateOfBirth)}
            </time>
          </dd>
        </div>
        <div>
          <dt>Responsável</dt>
          <dd>{child.guardianName}</dd>
        </div>
        <div>
          <dt>Acompanhamento ativo</dt>
          <dd>{child.careActive ? 'Sim' : 'Não'}</dd>
        </div>
        <div>
          <dt>Grau</dt>
          <dd>{child.reportedGrade ?? 'Não informado'}</dd>
        </div>
        <div className="care-full">
          <dt>Observações</dt>
          <dd className="child-notes">
            {child.notes ?? 'Nenhuma observação registrada.'}
          </dd>
        </div>
      </dl>
      {children}
      <div className="care-detail-actions">
        {onArchive && (
          <ActionButton
            variant="secondary"
            disabled={disabled}
            onClick={(event) => onArchive(event.currentTarget)}
          >
            {child.archived ? 'Desarquivar cadastro' : 'Arquivar cadastro'}
          </ActionButton>
        )}
        {!child.archived && onEdit && (
          <ActionButton
            variant="primary" className="care-primary"
            disabled={disabled}
            id="edit-child-details"
            onClick={(event) => onEdit(event.currentTarget)}
          >
            Editar cadastro
          </ActionButton>
        )}
        <ActionButton
          variant="secondary"
          disabled={disabled}
          id="close-child-details"
          onClick={onClose}
        >
          Fechar informações
        </ActionButton>
      </div>
    </WorkspacePanel>
  )
}
