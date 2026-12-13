import { ActionButton } from '../ActionButton/ActionButton'

export function DirectoryPagination({
  label,
  className,
  busy,
  page,
  hasNext,
  onPrevious,
  onNext
}: {
  label: string
  className: string
  busy: boolean
  page: number
  hasNext: boolean
  onPrevious: () => void
  onNext: () => void
}) {
  return (
    <nav className={className} aria-label={label}>
      <ActionButton
        variant="secondary"
        disabled={busy || page === 1}
        onClick={onPrevious}
      >
        Página anterior
      </ActionButton>
      <span>Página {page}</span>
      <ActionButton
        variant="secondary"
        disabled={busy || !hasNext}
        onClick={onNext}
      >
        Próxima página
      </ActionButton>
    </nav>
  )
}
