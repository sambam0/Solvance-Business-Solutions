import Link from 'next/link'
import type { Viewer } from '../lib/auth/viewer'
import SignOutButton from './SignOutButton'

export default function ClientShell({
  viewer,
  organizationName,
  children,
}: {
  viewer: Viewer
  organizationName?: string | null
  children: React.ReactNode
}) {
  return (
    <>
      <header className="shell-top">
        <div className="wrap-narrow shell-top-inner">
          <Link href="/" className="brand-mark">
            <span className="mk" />
            <span>Solvance</span>
          </Link>
          <div className="shell-nav">
            <span className="shell-org" title={organizationName || viewer.name}>
              {organizationName || viewer.name}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="page">
        <div className="wrap-narrow">{children}</div>
      </main>
    </>
  )
}
