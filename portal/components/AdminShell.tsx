import Link from 'next/link'
import AdminNav from './AdminNav'

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="shell-top">
        <div className="wrap shell-top-inner">
          <Link href="/admin" className="brand-mark">
            <span className="mk" />
            <span>Solvance</span>
          </Link>
          <AdminNav />
        </div>
      </header>
      <main className="page">
        <div className="wrap">{children}</div>
      </main>
    </>
  )
}
