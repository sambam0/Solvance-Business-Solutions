import { redirect } from 'next/navigation'
import { getViewer } from '../../lib/auth/viewer'
import { safeReturnPath } from '../../lib/labels'
import LoginForm from './LoginForm'

export const instant = false

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const viewer = await getViewer()
  if (viewer) redirect('/')

  const params = await searchParams
  const next = safeReturnPath(params.next)
  const expired = params.error === 'expired'

  return (
    <main className="page">
      <div className="wrap-narrow" style={{ maxWidth: 480 }}>
        <div className="stack">
          <div className="brand-mark">
            <span className="mk" />
            <span>Solvance</span>
          </div>
          <h1>Sign in to your project</h1>
          {expired ? (
            <p className="ink-2">
              That link has expired. Request a new one.
            </p>
          ) : null}
          <LoginForm next={next} />
          <p className="muted" style={{ fontSize: 14 }}>
            Trouble signing in? sam@solvance.net
          </p>
        </div>
      </div>
    </main>
  )
}
