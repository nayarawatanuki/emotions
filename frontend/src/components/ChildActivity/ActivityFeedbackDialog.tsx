import { useEffect, useId, useRef, useState } from 'react'
import { RewardConfetti } from '../RewardConfetti/RewardConfetti'
import { ActionButton } from '../ActionButton/ActionButton'
import type { ActivityFeedback } from '../../features/activities/activities-api'

export function ActivityFeedbackDialog({ activityId, feedback, onDismiss, dismissLabel = 'Continuar' }: {
  activityId: string
  feedback: ActivityFeedback
  onDismiss: () => void
  dismissLabel?: string
}) {
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [imageUnavailable, setImageUnavailable] = useState(false)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    heading.current?.focus()
    return () => { element?.close() }
  }, [])

  return (
    <dialog ref={dialog} className="activity-feedback-dialog" aria-labelledby={title}
      onCancel={(event) => { event.preventDefault(); onDismiss() }}>
      {feedback.kind === 'reward' && <RewardConfetti />}
      <h2 id={title} ref={heading} tabIndex={-1}>
        {feedback.kind === 'reward' ? 'Você conseguiu!' : 'Uma descoberta de cada vez'}
      </h2>
      {feedback.imageAlt !== null && !imageUnavailable ? (
        <img
          src={`/api/child/activities/${activityId}/results/${feedback.resultId}/feedback-image`}
          alt={feedback.imageAlt}
          onError={() => setImageUnavailable(true)}
        />
      ) : feedback.kind === 'support' ? (
        <img className="activity-support-mark" src={`${import.meta.env.BASE_URL}spectrum-ribbon.png`} alt="" />
      ) : null}
      <p>{feedback.message}</p>
      <footer className="activity-feedback-actions">
        <ActionButton variant="primary" onClick={onDismiss}>{dismissLabel}</ActionButton>
      </footer>
    </dialog>
  )
}
