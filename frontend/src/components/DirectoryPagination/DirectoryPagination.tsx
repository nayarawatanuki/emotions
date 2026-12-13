import { ActionButton } from '../ActionButton/ActionButton'
import './DirectoryPagination.css'

export type DirectoryPaginationProps = {
  label: string
  busy: boolean
  page: number
  hasNext: boolean
  onPrevious: () => void
  onNext: () => void
}

export function DirectoryPagination({ label, busy, page, hasNext, onPrevious, onNext }: DirectoryPaginationProps) {
  return (
    <nav className="directory-pagination" aria-label={label}>
      <ActionButton className="directory-page-button" variant="secondary" aria-label="Página anterior"
        disabled={busy || page === 1} onClick={onPrevious}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="m15 6-6 6 6 6" />
        </svg>
      </ActionButton>
      <span className="directory-current-page" aria-current="page">Página {page}</span>
      <ActionButton className="directory-page-button" variant="secondary" aria-label="Próxima página"
        disabled={busy || !hasNext} onClick={onNext}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </ActionButton>
    </nav>
  )
}
