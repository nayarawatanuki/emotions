import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ActionButton } from '../ActionButton/ActionButton'
import './ActivityForm.css'

const positions = [1, 2, 3]
const maximumImageBytes = 5 * 1024 * 1024

export function ActivityForm({
  disabled,
  error,
  onCancel,
  onSave
}: {
  disabled: boolean
  error: string
  onCancel: () => void
  onSave: (data: FormData) => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLParagraphElement>(null)
  const id = useId()
  const [validation, setValidation] = useState('')
  const message = validation || error
  useEffect(() => { title.current?.focus() }, [])
  useEffect(() => { if (message) feedback.current?.focus() }, [message])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (disabled) return
    const data = new FormData(event.currentTarget)
    const options = positions.map((position) =>
      String(data.get(`option${position}`)).normalize('NFC').trim().toLocaleLowerCase('pt-BR')
    )
    if (options.some((option) => !option) || new Set(options).size !== positions.length) {
      setValidation('Preencha três alternativas diferentes.')
      return
    }
    for (const key of ['image', 'rewardImage']) {
      const file = data.get(key)
      if (!(file instanceof File) || file.size === 0 || file.size > maximumImageBytes) {
        setValidation('Selecione as duas imagens, com até 5 MB cada.')
        return
      }
    }
    setValidation('')
    onSave(data)
  }

  return (
    <form className="activity-form" aria-labelledby={`${id}-title`} onSubmit={submit}
      onInput={() => { if (validation) setValidation('') }}>
      <h4 id={`${id}-title`} ref={title} tabIndex={-1}>Criar atividade</h4>
      <p className="form-hint">Todos os campos são obrigatórios.</p>
      <fieldset disabled={disabled}>
        <legend>Atividade</legend>
        <label className="form-field">Nome da atividade<input name="name" required maxLength={255} /></label>
        <label className="form-field">Emoção<input name="emotion" required maxLength={255} /></label>
        <label className="form-field">
          Imagem da atividade
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp"
            aria-describedby={`${id}-image-hint`} required />
        </label>
        <p className="form-hint" id={`${id}-image-hint`}>JPEG, PNG ou WebP, até 5 MB por imagem.</p>
        <label className="form-field">Descrição da imagem da atividade<input name="imageAlt" required maxLength={255} /></label>
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>Alternativas</legend>
        {positions.map((position) => (
          <label className="form-field" key={position}>
            Alternativa {position}
            <input name={`option${position}`} required maxLength={255} />
          </label>
        ))}
        <label className="form-field">
          Alternativa correta
          <select name="correctPosition" defaultValue="" required>
            <option value="" disabled>Selecione</option>
            {positions.map((position) => (
              <option key={position} value={position}>Alternativa {position}</option>
            ))}
          </select>
        </label>
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>Recompensa</legend>
        <label className="form-field">Mensagem da recompensa<textarea name="rewardMessage" required maxLength={1000} /></label>
        <label className="form-field">
          Imagem da recompensa
          <input name="rewardImage" type="file" accept="image/jpeg,image/png,image/webp"
            aria-describedby={`${id}-image-hint`} required />
        </label>
        <label className="form-field">Descrição da imagem da recompensa<input name="rewardImageAlt" required maxLength={255} /></label>
      </fieldset>
      <p className="form-feedback" role="alert" tabIndex={-1} ref={feedback}>{message}</p>
      <div className="care-detail-actions">
        <ActionButton variant="primary" className="care-primary" type="submit" disabled={disabled}>Salvar</ActionButton>
        <ActionButton variant="secondary" onClick={onCancel} disabled={disabled}>Cancelar</ActionButton>
      </div>
    </form>
  )
}
