import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import {
  answerActivity,
  type ActivityAnswerInput,
  type ActivityFeedback,
  type OpenActivity
} from '../../features/activities/activities-api'
import { emotionAppearance } from '../../features/activities/emotion-appearance'
import { ApiError } from '../../services/api'
import { ActivityFeedbackDialog } from './ActivityFeedbackDialog'
import './ChildActivity.css'

const directionByKey = new Map([['ArrowLeft', -1], ['ArrowUp', -1], ['ArrowRight', 1], ['ArrowDown', 1]])

export function ChildActivity({ activity, csrfToken, busy, onBusyChange, onUnauthorized, onBack }: {
  activity: OpenActivity
  csrfToken: string
  busy: boolean
  onBusyChange: (busy: boolean) => void
  onUnauthorized: () => void
  onBack: () => void
}) {
  const title = useId()
  const retry = useRef<HTMLButtonElement>(null)
  const request = useRef<AbortController | null>(null)
  const [imageStatus, setImageStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const draggedOption = useRef<string | null>(null)
  const options = useRef<HTMLDivElement>(null)
  const [attemptsUsed, setAttemptsUsed] = useState(activity.attemptsUsed)
  const [pending, setPending] = useState<ActivityAnswerInput | null>(null)
  const [stale, setStale] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState<ActivityFeedback | null>(null)
  useEffect(() => {
    if (imageStatus === 'ready') focusFirstOption()
  }, [imageStatus])
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => { if (error) retry.current?.focus() }, [error])

  function focusFirstOption() {
    options.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
  }

  async function submit(optionId: string) {
    if (request.current || stale || feedback || imageStatus !== 'ready') return
    const controller = new AbortController()
    request.current = controller
    const input = pending ?? {
      resultId: activity.resultId,
      optionId,
      operationId: crypto.randomUUID(),
      attempt: attemptsUsed + 1
    }
    setPending(input)
    onBusyChange(true)
    setError('')
    try {
      const result = await answerActivity(activity.id, input, csrfToken, controller.signal)
      if (controller.signal.aborted) return
      setAttemptsUsed(result.attemptsUsed)
      setPending(null)
      if (result.kind !== 'retry') setFeedback(result)
      else requestAnimationFrame(focusFirstOption)
    } catch (failure) {
      if (controller.signal.aborted) return
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) onUnauthorized()
      else if (failure instanceof ApiError && [404, 409].includes(failure.status)) {
        setStale(true)
        setError('Sua atividade mudou. Volte à lista e abra a atividade novamente se ela ainda estiver disponível.')
      } else {
        setError('Não conseguimos confirmar sua resposta. Você pode reenviar a mesma resposta.')
      }
    } finally {
      request.current = null
      if (!controller.signal.aborted) onBusyChange(false)
    }
  }

  function moveOptionFocus(event: KeyboardEvent<HTMLButtonElement>) {
    const step = directionByKey.get(event.key)
    if (!step || !options.current || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const buttons = Array.from(options.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
    const index = buttons.indexOf(event.currentTarget)
    if (index < 0) return
    event.preventDefault()
    buttons[(index + step + buttons.length) % buttons.length]?.focus()
  }

  return (
    <section className="child-activity" aria-labelledby={title}>
      <header>
        <h1 id={title}>{activity.name}</h1>
        <p>Escolha ou arraste a emoção que combina com a imagem.</p>
      </header>
      {imageStatus === 'error' ? (
        <p role="alert">Não foi possível abrir a imagem. Volte e abra a atividade novamente.</p>
      ) : (
        // Dragging onto the image is optional. Each answer is a native keyboard-operable button.
        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions
        <div className="child-activity-image"
          onDragOver={(event) => { if (draggedOption.current) event.preventDefault() }}
          onDrop={(event) => {
            const optionId = draggedOption.current
            if (!optionId) return
            event.preventDefault()
            draggedOption.current = null
            void submit(optionId)
          }}>
          <img
            src={`/api/child/activities/${activity.id}/image`}
            alt={activity.imageAlt}
            onLoad={() => setImageStatus('ready')}
            onError={() => setImageStatus('error')}
          />
        </div>
      )}
      <output>{!feedback && attemptsUsed > 0 ? 'Vamos olhar com calma e tentar de novo?' : ''}</output>
      <div className="child-answer-form">
        <fieldset disabled={busy || pending !== null || stale || feedback !== null || imageStatus !== 'ready'}>
          <legend>Qual emoção a imagem representa?</legend>
          <div className="child-answer-options" ref={options}>
            {activity.options.map((option) => {
              const appearance = emotionAppearance(option.label)
              return (
                <ActionButton key={option.id} data-emotion={appearance?.tone}
                  draggable={!busy && !pending && !stale && !feedback && imageStatus === 'ready'}
                  onClick={() => { void submit(option.id) }}
                  onKeyDown={moveOptionFocus}
                  onDragStart={(event) => {
                    draggedOption.current = option.id
                    event.dataTransfer.setData('text/plain', option.label)
                  }}
                  onDragEnd={() => { draggedOption.current = null }}>
                  {appearance && <span aria-hidden="true">{appearance.icon}</span>}
                  <span>{option.label}</span>
                </ActionButton>
              )
            })}
          </div>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        {pending && !stale && (
          <div className="child-activity-actions">
            <ActionButton ref={retry} variant="primary" disabled={busy} onClick={() => { void submit(pending.optionId) }}>
              {busy ? 'Enviando…' : 'Reenviar resposta'}
            </ActionButton>
          </div>
        )}
      </div>
      {feedback && <ActivityFeedbackDialog activityId={activity.id} feedback={feedback} onDismiss={onBack} />}
    </section>
  )
}
