import { ActionButton } from '../ActionButton/ActionButton'
import { DirectoryPagination } from '../DirectoryPagination/DirectoryPagination'
import { EmotionMedal } from '../EmotionMedal/EmotionMedal'
import { childRewardImage, loadChildMedals } from '../../features/activities/activities-api'
import { useCursorDirectory } from '../../features/directory/useCursorDirectory'
import './ChildMedals.css'

export function ChildMedals({ visible, disabled, onUnauthorized, focusTab }: {
  visible: boolean
  disabled: boolean
  onUnauthorized: () => void
  focusTab: () => void
}) {
  const { state, page, refresh, previousPage, nextPage } = useCursorDirectory({
    revision: 0, visible, load: loadChildMedals, onUnauthorized, onPageFocus: focusTab
  })
  const displayedPage = state.status === 'ready' ? state.page : state.status === 'loading' ? state.previous : undefined

  return (
    <div className="child-activity-panel">
      {state.status === 'loading' && <output>Carregando medalhinhas…</output>}
      {state.status === 'error' && (
        <>
          <p role="alert">Não foi possível carregar suas medalhinhas.</p>
          <ActionButton variant="secondary" disabled={disabled} onClick={refresh}>Tentar de novo</ActionButton>
        </>
      )}
      {displayedPage && (displayedPage.items.length ? (
        <>
          <ul className="child-medals">
            {displayedPage.items.map(({ id, activityId, emotion }) => (
              <li key={id}>
                <EmotionMedal size="small" emotion={emotion} src={childRewardImage(activityId, id)} />
                <span>{emotion}</span>
              </li>
            ))}
          </ul>
          {(page > 1 || displayedPage.nextCursor !== null) && (
            <DirectoryPagination label="Páginas de medalhinhas" busy={disabled || state.status === 'loading'}
              page={page} hasNext={displayedPage.nextCursor !== null}
              onPrevious={previousPage} onNext={nextPage} />
          )}
        </>
      ) : <p>Suas medalhinhas aparecem aqui quando você reconhece uma emoção.</p>)}
    </div>
  )
}
