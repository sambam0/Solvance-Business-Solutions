'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { DEV_LOGIN_OPTIONS } from '../../lib/auth/dev'
import { safeReturnPath } from '../../lib/labels'

export default function DevLogin({ next }: { next: string }) {
  const router = useRouter()
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function signIn(optionId: string) {
    setPending(optionId)
    setError(null)
    try {
      const res = await fetch('/api/auth/dev/sign-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId }),
        credentials: 'include',
      })
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; message?: string }
        | null
      if (!res.ok || !data?.ok) {
        setError(data?.message || 'Dev sign-in failed. Seed the demo users first.')
        return
      }
      router.push(safeReturnPath(next))
      router.refresh()
    } catch {
      setError('Dev sign-in failed.')
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="panel stack-sm" style={{ borderStyle: 'dashed' }}>
      <p className="section-kicker">Dev only</p>
      <p className="ink-2" style={{ fontSize: 14 }}>
        Skip the magic link while building locally.
      </p>
      <div className="stack-sm">
        {DEV_LOGIN_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={option.id === 'admin' ? 'btn brand' : 'btn ghost'}
            style={{ width: '100%' }}
            disabled={pending !== null}
            onClick={() => signIn(option.id)}
          >
            {pending === option.id ? 'Signing in…' : option.label}
          </button>
        ))}
      </div>
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  )
}
