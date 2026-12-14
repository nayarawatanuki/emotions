import { useEffect, useId, useRef, useState } from 'react'
import { RewardConfetti } from '../RewardConfetti/RewardConfetti'
import { ActionButton } from '../ActionButton/ActionButton'
import { childRewardImage, type ActivityFeedback } from '../../features/activities/activities-api'
import { EmotionMedal } from '../EmotionMedal/EmotionMedal'

export function ActivityFeedbackDialog({ activityId, feedback, onDismiss, dismissLabel = 'Continuar', replay = false }: {
  activityId: string
  feedback: ActivityFeedback
  onDismiss: () => void
  dismissLabel?: string
  replay?: boolean
}) {
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const dismiss = useRef<HTMLButtonElement>(null)
  const [imageUnavailable, setImageUnavailable] = useState(false)
  const reward = feedback.kind === 'reward'
  const image = childRewardImage(activityId, feedback.resultId)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    dismiss.current?.focus()
    return () => { element?.close() }
  }, [])

  return (
    <dialog ref={dialog} className="activity-feedback-dialog" aria-labelledby={title}
      onCancel={(event) => { event.preventDefault(); onDismiss() }}>
      {reward && !replay && <RewardConfetti />}
      <h2 id={title}>
        {reward ? (replay && feedback.emotion ? `Medalhinha de ${feedback.emotion}` : 'Você conseguiu!') : 'Uma descoberta de cada vez'}
      </h2>
      {reward && feedback.emotion && !replay && (
        <p>{feedback.unlockedMedal
          ? `Você acabou de desbloquear a medalhinha de ${feedback.emotion}!`
          : `Você reconheceu a emoção ${feedback.emotion} de novo!`}</p>
      )}
      {reward ? (
        <EmotionMedal emotion={feedback.emotion} src={feedback.imageAlt !== null ? image : undefined} alt={feedback.imageAlt ?? ''} />
      ) : feedback.imageAlt !== null && !imageUnavailable ? (
        <img
          src={image}
          alt={feedback.imageAlt}
          onError={() => setImageUnavailable(true)}
        />
      ) : (
        <img className="activity-support-mark" src={`${import.meta.env.BASE_URL}spectrum-ribbon.png`} alt="" />
      )}
      <p>{feedback.message}</p>
      <footer className="activity-feedback-actions">
        <ActionButton ref={dismiss} variant="primary" onClick={onDismiss}>{dismissLabel}</ActionButton>
      </footer>
    </dialog>
  )
}
