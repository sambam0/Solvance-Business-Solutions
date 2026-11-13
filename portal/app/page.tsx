import { redirect } from 'next/navigation'
import { requireViewer } from '../lib/auth/viewer'
import { listProjects } from '../lib/data/client'

export const instant = false

export default async function HomePage() {
  const viewer = await requireViewer()

  if (viewer.role === 'admin') {
    redirect('/admin')
  }

  const projects = await listProjects(viewer)
  if (projects.length === 1) {
    redirect(`/p/${projects[0].id}`)
  }
  if (projects.length > 1) {
    redirect('/projects')
  }

  return (
    <main className="page">
      <div className="wrap-narrow stack">
        <h1>Your project space</h1>
        <p className="ink-2">
          Your project space is being set up. You will get an email when the first update is posted.
        </p>
      </div>
    </main>
  )
}
