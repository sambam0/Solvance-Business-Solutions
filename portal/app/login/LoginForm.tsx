'use client'

import { useState } from 'react'
import { authClient } from '../../lib/auth/client'

export default function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    try {
      await authClient.signIn.magicLink({
        email: email.trim().toLowerCase(),
        callbackURL: next || '/',
        errorCallbackURL: '/login?error=expired',
      })
    } catch {
      // Always show the same confirmation.
    } finally {
      setSent(true)
      setPending(false)
    }
  }

  if (sent) {
    return (
      <div className="panel stack-sm">
        <p className="ink-2">
          Check your inbox. If that address has a project with us, a sign-in link is on its way. It works for 15 minutes.
        </p>
      </div>
    )
  }

  return (
    <form className="panel stack" onSubmit={onSubmit}>
      <div className="field-group">
        <label htmlFor="email">Work email</label>
        <input
          id="email"
          className="field"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <button className="btn brand" type="submit" disabled={pending}>
        {pending ? 'Sending…' : 'Email me a sign-in link'}
      </button>
    </form>
  )
}
