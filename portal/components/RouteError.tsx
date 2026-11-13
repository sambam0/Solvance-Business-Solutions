'use client'

import { useEffect } from 'react'

export default function RouteError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="stack" role="alert">
      <h1>Something went wrong</h1>
      <p className="ink-2">
        Something went wrong loading this page. Try again, or email sam@solvance.net.
      </p>
      <div>
        <button type="button" className="btn primary" onClick={() => retry()}>
          Try again
        </button>
      </div>
    </div>
  )
}
