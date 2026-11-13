import SpringCard from '@/components/SpringCard'
import { requireViewer } from '@/lib/auth/viewer'
import { listProjects } from '@/lib/data/client'
import { stageLabel } from '@/lib/ui'

export default async function ProjectsPage() {
  const viewer = await requireViewer()
  const projects = await listProjects(viewer)

  return (
    <div className="stack">
      <h1>Your projects</h1>
      {projects.length === 0 ? (
        <p className="ink-2">
          Your project space is being set up. You will get an email when the first update is posted.
        </p>
      ) : (
        <div className="stack-sm">
          {projects.map((project) => (
            <SpringCard
              key={project.id}
              href={`/p/${project.id}`}
              className="stack-sm"
              style={{ display: 'grid', gap: 8, padding: 24 }}
            >
              <h2>{project.name}</h2>
              <span className="mono muted" style={{ fontSize: 12, textTransform: 'uppercase' }}>
                {stageLabel(project.stage)}
              </span>
              {project.statusLine ? <p className="ink-2">{project.statusLine}</p> : null}
            </SpringCard>
          ))}
        </div>
      )}
    </div>
  )
}
