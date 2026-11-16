import { redirect } from 'next/navigation'
import { isDevLoginEnabled } from '../../lib/auth/dev'
import { getViewer } from '../../lib/auth/viewer'
import { safeReturnPath } from '../../lib/labels'
import DevLogin from './DevLogin'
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
  const showDevLogin = isDevLoginEnabled()

  return (
    <main className="page-login">
      <div className="wrap-narrow" style={{ maxWidth: 400 }}>
        <div className="stack" style={{ gap: 28 }}>
          <div className="stack-tight">
            <div className="brand-mark" style={{ marginBottom: 8 }}>
              <span className="mk" />
              <span>Solvance</span>
            </div>
            <h1>Sign in to your project</h1>
            {expired ? (
              <p className="ink-2" style={{ fontSize: 14 }}>
                That link has expired. Request a new one.
              </p>
            ) : (
              <p className="ink-2" style={{ fontSize: 14 }}>
                We will email you a link. No password.
              </p>
            )}
          </div>
          {showDevLogin ? <DevLogin next={next} /> : null}
          <LoginForm next={next} />
          <p className="muted" style={{ fontSize: 13 }}>
            Trouble signing in? sam@solvance.net
          </p>
        </div>
      </div>
    </main>
  )
}
