import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="page">
      <div className="wrap-narrow stack">
        <h1>Not found</h1>
        <p className="ink-2">
          This page does not exist, or you do not have access to it.
        </p>
        <div>
          <Link className="btn brand" href="/">
            Go home
          </Link>
        </div>
      </div>
    </main>
  )
}
