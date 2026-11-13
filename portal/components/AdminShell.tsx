import Link from 'next/link'
import SignOutButton from './SignOutButton'

export default function AdminShell({
  children,
  active,
}: {
  children: React.ReactNode
  active?: 'inbox' | 'clients'
}) {
  return (
    <>
      <header className="shell-top">
        <div className="wrap shell-top-inner">
          <Link href="/admin" className="brand-mark">
            <span className="mk" />
            <span>Solvance</span>
          </Link>
          <nav className="shell-nav" aria-label="Admin">
            <Link href="/admin" data-active={active === 'inbox' ? 'true' : 'false'}>
              Inbox
            </Link>
            <Link
              href="/admin/clients"
              data-active={active === 'clients' ? 'true' : 'false'}
            >
              Clients
            </Link>
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main className="page">
        <div className="wrap">{children}</div>
      </main>
    </>
  )
}
