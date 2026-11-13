'use client'

import { useRouter } from 'next/navigation'
import { createContext, useContext, useRef, useState } from 'react'

export type ActionResult = {
  ok: boolean
  error?: string
  fieldErrors?: Record<string, string>
  [key: string]: unknown
}

type FormState = {
  fieldErrors: Record<string, string>
  pending: boolean
}

const FormStateContext = createContext<FormState>({ fieldErrors: {}, pending: false })

/** Inline error for a named field inside an ActionForm. */
export function FieldError({ name }: { name: string }) {
  const { fieldErrors } = useContext(FormStateContext)
  const message = fieldErrors[name]
  if (!message) return null
  return (
    <p className="field-error" id={`${name}-error`} role="alert">
      {message}
    </p>
  )
}

type Props = {
  action: (formData: FormData) => Promise<ActionResult>
  children?: React.ReactNode
  submitLabel: string
  pendingLabel?: string
  /** Button class, e.g. "btn primary". */
  submitClassName?: string
  /** Hidden inputs added to every submission. */
  hidden?: Record<string, string>
  /** window.confirm text shown before submitting. */
  confirm?: string
  resetOnSuccess?: boolean
  /** Shown after a successful submit. */
  successMessage?: string
  /** Navigate on success. `{key}` is replaced from the action result. */
  successHref?: string
  disabled?: boolean
  className?: string
}

export default function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel,
  submitClassName = 'btn primary',
  hidden,
  confirm,
  resetOnSuccess,
  successMessage,
  successHref,
  disabled,
  className,
}: Props) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || disabled) return
    if (confirm && !window.confirm(confirm)) return

    const formData = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    setFieldErrors({})
    setDone(false)

    try {
      const result = await action(formData)
      if (!result.ok) {
        setError(result.error ?? 'Something went wrong. Try again.')
        setFieldErrors(result.fieldErrors ?? {})
        return
      }
      if (successHref) {
        const href = successHref.replace(/\{(\w+)\}/g, (_, key: string) =>
          String(result[key] ?? ''),
        )
        router.push(href)
        return
      }
      if (resetOnSuccess) formRef.current?.reset()
      setDone(true)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <FormStateContext.Provider value={{ fieldErrors, pending }}>
      <form
        ref={formRef}
        className={className ?? 'stack-sm'}
        onSubmit={onSubmit}
        noValidate
      >
        {hidden
          ? Object.entries(hidden).map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))
          : null}
        {children}
        <div className="form-actions">
          <button
            type="submit"
            className={submitClassName}
            disabled={pending || disabled}
          >
            {pending ? (pendingLabel ?? 'Working…') : submitLabel}
          </button>
          {error ? (
            <span className="field-error" role="alert">
              {error}
            </span>
          ) : null}
          {done && !error && successMessage ? (
            <span className="muted" style={{ fontSize: 14 }} role="status">
              {successMessage}
            </span>
          ) : null}
        </div>
      </form>
    </FormStateContext.Provider>
  )
}
