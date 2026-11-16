import Link from 'next/link'
import LocalTime from '@/components/LocalTime'
import SpringCard from '@/components/SpringCard'
import StatusPill from '@/components/StatusPill'
import { requireAdmin } from '@/lib/auth/viewer'
import { listInbox, listProjectsOverview, type InboxItem } from '@/lib/data/admin'
import {
  lastMoveLabel,
  stageLabel,
  ticketStatusLabelAdmin,
  ticketTone,
  ticketTypeLabel,
} from '@/lib/ui'

function InboxRow({ item }: { item: InboxItem }) {
  return (
    <Link href={`/admin/tickets/${item.id}`} className="list-row">
      <div style={{ minWidth: 0 }}>
        <div className="list-row-sub">
          {item.organizationName} · {item.projectName}
        </div>
        <div className="list-row-title">{item.title}</div>
      </div>
      <div className="list-row-meta">
        <StatusPill
          label={ticketStatusLabelAdmin(item.status)}
          tone={ticketTone(item.status)}
        />
        <span>{ticketTypeLabel(item.type)}</span>
        <span>{lastMoveLabel(item.lastMessageByRole, 'admin', item.lastMessageAt)}</span>
      </div>
    </Link>
  )
}

export default async function AdminPage() {
  const viewer = await requireAdmin()
  const [{ needsReply, otherOpen }, projects] = await Promise.all([
    listInbox(viewer),
    listProjectsOverview(viewer),
  ])

  return (
    <div className="board">
      <header className="page-header">
        <h1>Inbox</h1>
        <p>What needs a move from Solvance, then the rest of the board.</p>
      </header>

      <section className="stack-sm">
        <div className="section-head">
          <h2 className="emphasis">Needs you</h2>
          <span className="count">{needsReply.length}</span>
        </div>
        {needsReply.length === 0 ? (
          <p className="empty">Nothing waiting on you.</p>
        ) : (
          <SpringCard hoverY={0} className="list list-lead">
            {needsReply.map((item) => (
              <InboxRow key={item.id} item={item} />
            ))}
          </SpringCard>
        )}
      </section>

      <div className="board-split">
        {otherOpen.length > 0 ? (
          <section className="stack-sm">
            <div className="section-head">
              <h2>Open</h2>
              <span className="count">{otherOpen.length}</span>
            </div>
            <div className="list">
              {otherOpen.map((item) => (
                <InboxRow key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : (
          <div />
        )}

        <section className="stack-sm">
          <div className="section-head">
            <h2>Projects</h2>
            <span className="count">{projects.length}</span>
          </div>
          {projects.length === 0 ? (
            <p className="empty">
              No active projects. Create one from a{' '}
              <Link href="/admin/clients" className="link-quiet">
                client
              </Link>{' '}
              page.
            </p>
          ) : (
            <div className="list">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/admin/projects/${project.id}`}
                  className="list-row"
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="list-row-sub">{project.organizationName}</div>
                    <div className="list-row-title">{project.name}</div>
                    {project.statusLine ? (
                      <p className="ink-2" style={{ fontSize: 13, marginTop: 4 }}>
                        {project.statusLine}
                      </p>
                    ) : null}
                    {project.scopeTotal > 0 ? (
                      <div style={{ display: 'grid', gap: 5, marginTop: 8, maxWidth: 220 }}>
                        <div className="scope-bar" style={{ height: 3.5 }}>
                          {project.scopeDone > 0 ? (
                            <div
                              className="scope-bar-done"
                              style={{ width: `${(project.scopeDone / project.scopeTotal) * 100}%` }}
                            />
                          ) : null}
                          {project.scopeBuilding > 0 ? (
                            <div
                              className="scope-bar-building"
                              style={{ width: `${(project.scopeBuilding / project.scopeTotal) * 100}%` }}
                            />
                          ) : null}
                        </div>
                        <span className="muted" style={{ fontSize: 11.5 }}>
                          {project.scopeDone}/{project.scopeTotal} shipped
                          {project.scopeBuilding > 0 ? ` · ${project.scopeBuilding} building` : ''}
                        </span>
                      </div>
                    ) : null}
                  </div>
                  <div className="list-row-meta-stack">
                    <span>{stageLabel(project.stage)}</span>
                    <span>Next: {project.nextMilestone ?? 'none set'}</span>
                    <span>
                      Updated{' '}
                      {project.lastPublishedAt ? (
                        <LocalTime value={project.lastPublishedAt} dateOnly />
                      ) : (
                        'never'
                      )}
                    </span>
                    {project.quietDays !== null ? (
                      <span className="quiet-flag">Quiet {project.quietDays}d</span>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
