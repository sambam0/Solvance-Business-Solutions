'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import {
  deleteUpdateAction,
  publishUpdateAction,
  saveUpdateDraftAction,
} from '@/lib/actions/admin'

type Props = {
  projectId: string
  organizationName: string
  recipientCount: number
  update?: { id: string; title: string; body: string; published: boolean }
}

export default function UpdateEditor({
  projectId,
  organizationName,
  recipientCount,
  update,
}: Props) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState<string | null>(null)

  const idPrefix = update ? `update-${update.id}` : 'update-new'

  async function run(mode: 'save' | 'publish' | 'delete') {
    const form = formRef.current
    if (!form || pending) return

    if (mode === 'publish') {
      const people = `${recipientCount} ${recipientCount === 1 ? 'person' : 'people'}`
      if (!window.confirm(`Publish and email ${people} at ${organizationName}?`)) return
    }
    if (mode === 'delete') {
      const text = update?.published
        ? 'Delete this update? Clients will no longer see it.'
        : 'Delete this draft?'
      if (!window.confirm(text)) return
    }

    setPending(true)
    setError(null)
    setFieldErrors({})
    setMessage(null)

    try {
      if (mode === 'delete' && update) {
        const fd = new FormData()
        fd.set('updateId', update.id)
        fd.set('projectId', projectId)
        await deleteUpdateAction(fd)
        router.refresh()
        return
      }

      const fd = new FormData(form)
      fd.set('projectId', projectId)
      if (update) fd.set('id', update.id)

      const saved = await saveUpdateDraftAction(fd)
      if (!saved.ok) {
        setError(saved.error)
        setFieldErrors(saved.fieldErrors ?? {})
        return
      }

      if (mode === 'publish') {
        const pub = new FormData()
        pub.set('updateId', saved.id)
        pub.set('projectId', projectId)
        await publishUpdateAction(pub)
        setMessage('Published.')
      } else {
        setMessage(update?.published ? 'Changes saved.' : 'Draft saved.')
      }

      if (!update) form.reset()
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setPending(false)
    }
  }

  const isPublished = update?.published === true

  return (
    <form
      ref={formRef}
      className="stack-sm"
      onSubmit={(e) => {
        e.preventDefault()
        void run('save')
      }}
      noValidate
    >
      <div className="field-group">
        <label htmlFor={`${idPrefix}-title`}>Title</label>
        <input
          id={`${idPrefix}-title`}
          name="title"
          className="field"
          type="text"
          maxLength={120}
          defaultValue={update?.title ?? ''}
        />
        {fieldErrors.title ? <p className="field-error">{fieldErrors.title}</p> : null}
      </div>
      <div className="field-group">
        <label htmlFor={`${idPrefix}-body`}>Body (markdown)</label>
        <textarea
          id={`${idPrefix}-body`}
          name="body"
          className="field"
          defaultValue={update?.body ?? ''}
        />
        {fieldErrors.body ? <p className="field-error">{fieldErrors.body}</p> : null}
      </div>
      <div className="form-actions">
        <button type="submit" className="btn ghost" disabled={pending}>
          {isPublished ? 'Save changes' : 'Save draft'}
        </button>
        {!isPublished ? (
          <button
            type="button"
            className="btn primary"
            disabled={pending}
            onClick={() => void run('publish')}
          >
            Publish
          </button>
        ) : null}
        {update ? (
          <button
            type="button"
            className="btn ghost"
            disabled={pending}
            onClick={() => void run('delete')}
          >
            Delete
          </button>
        ) : null}
        {error ? (
          <span className="field-error" role="alert">
            {error}
          </span>
        ) : null}
        {message && !error ? (
          <span className="muted" style={{ fontSize: 14 }} role="status">
            {message}
          </span>
        ) : null}
      </div>
    </form>
  )
}
