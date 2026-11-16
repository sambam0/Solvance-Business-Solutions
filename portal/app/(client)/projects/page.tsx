import Link from 'next/link'
import { requireViewer } from '@/lib/auth/viewer'
import { listProjects } from '@/lib/data/client'
import { stageLabel } from '@/lib/ui'

export default async function ProjectsPage() {
  const viewer = await requireViewer()
  const projects = await listProjects(viewer)

  return (
    <div className="stack">
      <header className="page-header">
        <h1>Your projects</h1>
      </header>
      {projects.length === 0 ? (
        <p className="empty">
          Your project space is being set up. You will get an email when the first update
          is posted.
        </p>
      ) : (
        <div className="list">
          {projects.map((project) => (
            <Link key={project.id} href={`/p/${project.id}`} className="list-row">
              <div style={{ minWidth: 0 }}>
                <div className="list-row-title">{project.name}</div>
                {project.statusLine ? (
                  <p className="ink-2" style={{ fontSize: 13, marginTop: 4 }}>
                    {project.statusLine}
                  </p>
                ) : null}
              </div>
              <div className="list-row-meta">
                <span>{stageLabel(project.stage)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
