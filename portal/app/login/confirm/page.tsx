import Link from 'next/link'
import { notFound } from 'next/navigation'
import { env } from '../../../lib/env'

function isSafeVerificationUrl(raw: string | undefined) {
  if (!raw) return null
  try {
    const url = new URL(raw)
    const origin = new URL(env.BETTER_AUTH_URL).origin
    if (url.origin !== origin) return null
    if (!url.pathname.startsWith('/api/auth/')) return null
    return url.toString()
  } catch {
    return null
  }
}

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>
}) {
  const params = await searchParams
  const verificationUrl = isSafeVerificationUrl(params.u)
  if (!verificationUrl) notFound()

  return (
    <main className="page">
      <div className="wrap-narrow" style={{ maxWidth: 480 }}>
        <div className="stack">
          <div className="brand-mark">
            <span className="mk" />
            <span>Solvance</span>
          </div>
          <h1>One more step</h1>
          <p className="ink-2">
            Click below to finish signing in. This keeps automated email scanners from using up your link.
          </p>
          <div>
            <a className="btn brand" href={verificationUrl}>
              Sign in
            </a>
          </div>
          <p className="muted" style={{ fontSize: 14 }}>
            Link already used? <Link href="/login">Request a new one</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
