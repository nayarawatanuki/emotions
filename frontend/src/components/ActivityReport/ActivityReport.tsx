import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ActionButton } from '../ActionButton/ActionButton'
import { loadActivityReport } from '../../features/activities/activities-api'
import { ApiError } from '../../services/api'
import './ActivityReport.css'

type Report = Awaited<ReturnType<typeof loadActivityReport>>
const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' })

export function ActivityReport({ path, onDismiss, onUnauthorized }: {
  path: string
  onDismiss: () => void
  onUnauthorized: () => void
}) {
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const content = useRef<HTMLElement>(null)
  const [report, setReport] = useState<Report | null>(null)
  const [error, setError] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    heading.current?.focus()
    return () => { element?.close() }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadActivityReport(path, controller.signal).then((result) => {
      if (!controller.signal.aborted) setReport(result)
    }).catch((failure: unknown) => {
      if (controller.signal.aborted) return
      if (failure instanceof ApiError && [401, 403].includes(failure.status)) onUnauthorized()
      else setError(true)
    })
    return () => controller.abort()
  }, [path, retry, onUnauthorized])

  async function print() {
    const article = content.current
    if (!article || printing) return
    setPrinting(true)
    setImageError(false)
    try {
      await Promise.all([...article.querySelectorAll('img')].map((image) => image.decode()))
      if (article.isConnected) window.print()
    } catch {
      setImageError(true)
    } finally {
      setPrinting(false)
    }
  }

  return createPortal(
    <dialog ref={dialog} className="activity-report" aria-labelledby={title}
      onCancel={(event) => { event.preventDefault(); onDismiss() }}>
      <article ref={content} className="activity-report-content">
        <h2 id={title} ref={heading} tabIndex={-1}>Relatório de atividade</h2>
        {error && <p role="alert">Não foi possível carregar o relatório.</p>}
        {!error && !report && <output>Carregando relatório…</output>}
        {report && (
          <>
            <section>
              <h3>{report.name}</h3>
              <p>{report.childName} · Execução {report.sequence}</p>
              <p>Emoção: {report.emotion}</p>
              {report.activityImageAlt !== null && (
                <img src={`/api${path}/images/activity`} alt={report.activityImageAlt} />
              )}
              <h4>Alternativas</h4>
              <ol>{report.options.map((option) => (
                <li key={option.id}>{option.label}{option.isCorrect && ' (correta)'}</li>
              ))}</ol>
            </section>
            <section>
              <h3>Resultados</h3>
              <p>
                {report.outcome === 'correct' ? 'Concluída com acerto' : 'Concluída sem acerto'} ·{' '}
                <time dateTime={report.completedAt}>{date.format(new Date(report.completedAt))}</time>
              </p>
              <table className="activity-directory-table">
                <caption>Tentativas da execução {report.sequence}</caption>
                <thead><tr>
                  <th scope="col">Tentativa</th><th scope="col">Resposta</th>
                  <th scope="col">Resultado</th><th scope="col">Tempo</th>
                </tr></thead>
                <tbody>{report.attempts.map((attempt) => (
                  <tr key={attempt.id}>
                    <th scope="row">{attempt.attemptNumber}</th>
                    <td>{report.options.find(({ id }) => id === attempt.selectedOptionId)?.label ?? 'Indisponível'}</td>
                    <td>{attempt.isCorrect ? 'Correta' : 'Incorreta'}</td>
                    <td>{attempt.durationSeconds} s</td>
                  </tr>
                ))}</tbody>
              </table>
            </section>
            <section>
              <h3>Observações da ficha</h3>
              <p className="activity-report-notes">{report.observations?.trim() || 'Nenhuma observação registrada.'}</p>
            </section>
            <section>
              <h3>Recompensa</h3>
              <p>{report.rewardMessage}</p>
              {report.rewardImageAlt !== null && (
                <img src={`/api${path}/images/reward`} alt={report.rewardImageAlt} />
              )}
            </section>
          </>
        )}
      </article>
      {imageError && <p className="activity-report-controls" role="alert">As imagens não carregaram. Reabra o relatório e tente de novo.</p>}
      <div className="activity-report-controls">
        {error && <ActionButton variant="secondary" onClick={() => { setError(false); setRetry((value) => value + 1) }}>Tentar novamente</ActionButton>}
        {report && <ActionButton variant="primary" disabled={printing} onClick={() => { void print() }}>Imprimir ou salvar em PDF</ActionButton>}
        <ActionButton variant="secondary" onClick={onDismiss}>Fechar relatório</ActionButton>
      </div>
    </dialog>,
    document.body
  )
}
