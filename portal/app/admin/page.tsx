import Link from 'next/link'
import LocalTime from '@/components/LocalTime'
import SpringCard from '@/components/SpringCard'
import StatusPill from '@/components/StatusPill'
import { requireAdmin } from '@/lib/auth/viewer'
import { listInbox, listProjectsOverview, type InboxItem } from '@/lib/data/admin'
import {
  ageLabel,
  stageLabel,
  ticketStatusLabelAdmin,
  ticketTone,
  ticketTypeLabel,
} from '@/lib/ui'

function InboxRow({ item }: { item: InboxItem }) {
  return (
    <Link href={`/admin/tickets/${item.id}`} className="list-row">
      <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
        <span className="muted" style={{ fontSize: 13 }}>
          {item.organizationName} · {item.projectName}
        </span>
        <strong>{item.title}</strong>
      </div>
      <div className="row" style={{ flexShrink: 0 }}>
        <StatusPill
          label={ticketStatusLabelAdmin(item.status)}
          tone={ticketTone(item.status)}
        />
        <span className="mono muted" style={{ fontSize: 12 }}>
          {ticketTypeLabel(item.type)}
        </span>
        <span className="mono muted" style={{ fontSize: 12 }} title="Time since last message">
          {ageLabel(item.lastMessageAt)}
        </span>
      </div>
    </Link>
  )
}

function InboxList({ items }: { items: InboxItem[] }) {
  return (
    <div className="surface">
      {items.map((item) => (
        <InboxRow key={item.id} item={item} />
      ))}
    </div>
  )
}

export default async function AdminPage() {
  const viewer = await requireAdmin()
  const [{ needsReply, otherOpen }, projects] = await Promise.all([
    listInbox(viewer),
    listProjectsOverview(viewer),
  ])

  return (
    <div className="stack">
      <h1>Inbox</h1>

      <section className="stack-sm">
        <div className="row">
          <h2>Needs your reply</h2>
          <span className="pill">{needsReply.length}</span>
        </div>
        {needsReply.length === 0 ? (
          <p className="ink-2">Nothing waiting on you.</p>
        ) : (
          <InboxList items={needsReply} />
        )}
      </section>

      {otherOpen.length > 0 ? (
        <section className="stack-sm">
          <div className="row">
            <h2>Open, not waiting on you</h2>
            <span className="pill">{otherOpen.length}</span>
          </div>
          <InboxList items={otherOpen} />
        </section>
      ) : null}

      <section className="stack-sm">
        <h2>Projects</h2>
        {projects.length === 0 ? (
          <p className="ink-2">
            No active projects. Create one from a <Link href="/admin/clients" style={{ textDecoration: 'underline' }}>client</Link> page.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gap: 'var(--sp-sm)',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            }}
          >
            {projects.map((project) => (
              <SpringCard
                key={project.id}
                href={`/admin/projects/${project.id}`}
                style={{ display: 'grid', gap: 8, padding: 20, alignContent: 'start' }}
              >
                <span className="muted" style={{ fontSize: 13 }}>
                  {project.organizationName}
                </span>
                <h3>{project.name}</h3>
                <div className="row">
                  <span className="pill">{stageLabel(project.stage)}</span>
                  {project.quietDays !== null ? (
                    <span className="quiet-flag">Quiet for {project.quietDays} days</span>
                  ) : null}
                </div>
                {project.statusLine ? (
                  <p className="ink-2" style={{ fontSize: 14 }}>
                    {project.statusLine}
                  </p>
                ) : null}
                <p className="mono muted" style={{ fontSize: 12 }}>
                  Next: {project.nextMilestone ?? 'none set'}
                  <br />
                  Last update:{' '}
                  {project.lastPublishedAt ? (
                    <LocalTime value={project.lastPublishedAt} dateOnly />
                  ) : (
                    'none yet'
                  )}
                </p>
              </SpringCard>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
