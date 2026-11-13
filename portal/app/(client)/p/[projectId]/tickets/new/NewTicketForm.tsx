'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createTicketAction } from '@/lib/actions/tickets'
import { TICKET_TYPE_LABELS_CLIENT } from '@/lib/labels'

type TicketType = keyof typeof TICKET_TYPE_LABELS_CLIENT

const TYPES = Object.keys(TICKET_TYPE_LABELS_CLIENT) as TicketType[]

export default function NewTicketForm({
  projectId,
  defaultTitle,
  readOnly,
}: {
  projectId: string
  defaultTitle: string
  readOnly: boolean
}) {
  const router = useRouter()
  const [type, setType] = useState<TicketType>('question')
  const [title, setTitle] = useState(defaultTitle)
  const [body, setBody] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || readOnly) return

    const formData = new FormData()
    formData.set('projectId', projectId)
    formData.set('type', type)
    formData.set('title', title)
    formData.set('body', body)

    setPending(true)
    setError(null)
    setFieldErrors({})
    try {
      const result = await createTicketAction(formData)
      if (!result.ok) {
        setError(result.error)
        setFieldErrors(result.fieldErrors ?? {})
        return
      }
      router.push(`/p/${projectId}/tickets/${result.ticketId}?sent=1`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="panel stack" onSubmit={onSubmit} noValidate>
      <fieldset
        className="field-group"
        style={{ border: 0, padding: 0, minInlineSize: 0 }}
        disabled={readOnly}
      >
        <legend style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink-2)', marginBottom: 6 }}>
          Type
        </legend>
        <div className="row">
          {TYPES.map((value) => (
            <label
              key={value}
              className="btn ghost"
              style={{
                cursor: readOnly ? 'not-allowed' : 'pointer',
                borderColor: type === value ? 'var(--brand)' : undefined,
                background: type === value ? 'var(--soft)' : undefined,
              }}
            >
              <input
                className="radio"
                type="radio"
                name="type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
              />
              {TICKET_TYPE_LABELS_CLIENT[value]}
            </label>
          ))}
        </div>
        {fieldErrors.type ? <p className="field-error">{fieldErrors.type}</p> : null}
      </fieldset>

      <div className="field-group">
        <label htmlFor="title">Summary</label>
        <input
          id="title"
          name="title"
          className="field"
          type="text"
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={readOnly}
          aria-invalid={fieldErrors.title ? true : undefined}
          aria-describedby={fieldErrors.title ? 'title-error' : undefined}
        />
        {fieldErrors.title ? (
          <p className="field-error" id="title-error">
            {fieldErrors.title}
          </p>
        ) : null}
      </div>

      <div className="field-group">
        <label htmlFor="body">Details</label>
        <textarea
          id="body"
          name="body"
          className="field"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={readOnly}
          aria-invalid={fieldErrors.body ? true : undefined}
          aria-describedby={fieldErrors.body ? 'body-error' : undefined}
        />
        {fieldErrors.body ? (
          <p className="field-error" id="body-error">
            {fieldErrors.body}
          </p>
        ) : null}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn brand" disabled={pending || readOnly}>
          {pending ? 'Sending…' : 'Send'}
        </button>
        {error ? (
          <span className="field-error" role="alert">
            {error}
          </span>
        ) : null}
      </div>
    </form>
  )
}
