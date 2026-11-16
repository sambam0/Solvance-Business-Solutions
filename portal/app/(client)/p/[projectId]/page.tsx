import Link from 'next/link'
import { notFound } from 'next/navigation'
import LocalTime from '@/components/LocalTime'
import MarkdownBody from '@/components/MarkdownBody'
import ProjectFiles from '@/components/ProjectFiles'
import ScopeView from '@/components/ScopeView'
import SpringCard from '@/components/SpringCard'
import StageTrack from '@/components/StageTrack'
import StatusPill from '@/components/StatusPill'
import ViewAsClientBanner from '@/components/ViewAsClientBanner'
import { requireViewer } from '@/lib/auth/viewer'
import { getProjectView, type ClientProjectView } from '@/lib/data/client'
import { listProjectFiles } from '@/lib/data/files'
import {
  lastMoveLabel,
  measureLabel,
  ticketStatusLabelClient,
  ticketTone,
  ticketTypeLabel,
} from '@/lib/ui'
import styles from './page.module.css'

export const instant = false

type Ticket = ClientProjectView['tickets'][number]

function TicketRow({ ticket, projectId }: { ticket: Ticket; projectId: string }) {
  return (
    <Link href={`/p/${projectId}/tickets/${ticket.id}`} className="list-row">
      <div style={{ minWidth: 0 }}>
        <div className="list-row-title">{ticket.title}</div>
        <div className="list-row-sub">{ticketTypeLabel(ticket.type)}</div>
      </div>
      <div className="list-row-meta">
        <StatusPill
          label={ticketStatusLabelClient(ticket.status)}
          tone={ticketTone(ticket.status)}
        />
        <span>
          {lastMoveLabel(ticket.lastMessageByRole, 'client', ticket.lastMessageAt)}
        </span>
      </div>
    </Link>
  )
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const viewer = await requireViewer()
  const [view, files] = await Promise.all([
    getProjectView(viewer, projectId),
    listProjectFiles(viewer, projectId),
  ])
  if (!view || !files) notFound()

  const { project, milestones, actionItems, scopeItems, updates, tickets } = view
  const [latest, ...earlier] = updates
  const openTickets = tickets.filter((t) => t.status !== 'done')
  const resolvedTickets = tickets.filter((t) => t.status === 'done')
  const hasLead =
    Boolean(project.statusLine) ||
    Boolean(project.previewUrl) ||
    actionItems.length > 0
  const hasScope = Boolean(project.scopeBrief?.trim()) || scopeItems.length > 0

  return (
    <div className="stack">
      {viewer.role === 'admin' ? (
        <ViewAsClientBanner
          organizationName={project.organizationName}
          projectId={project.id}
        />
      ) : null}

      <header className={styles.hero}>
        <div className={styles.heroText}>
          <h1>{project.name}</h1>
          <p className={styles.meta}>
            {measureLabel(project.measure)}
            {project.targetDate ? (
              <>
                {' · Target '}
                <LocalTime value={project.targetDate} dateOnly />
              </>
            ) : null}
          </p>
        </div>
        <StageTrack stage={project.stage} />
      </header>

      {hasLead ? (
        <SpringCard bare hoverY={0} className="lead">
          {project.statusLine ? <h2>{project.statusLine}</h2> : <h2>This week</h2>}
          {project.previewUrl ? (
            <div className="lead-actions">
              <a
                className="btn brand"
                href={project.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open the live preview
              </a>
            </div>
          ) : null}
          {actionItems.length > 0 ? (
            <div className="lead-waiting">
              <p className="lead-waiting-label">Waiting on you</p>
              {actionItems.map((item) => (
                <div key={item.id} className="action-item">
                  <div>
                    <strong>{item.title}</strong>
                    {item.detail ? <p>{item.detail}</p> : null}
                  </div>
                  <Link
                    className="btn ghost compact"
                    href={`/p/${project.id}/tickets/new?summary=${encodeURIComponent(`Re: ${item.title}`)}`}
                  >
                    Send a note
                  </Link>
                </div>
              ))}
            </div>
          ) : null}
        </SpringCard>
      ) : null}

      {hasScope ? (
        <section className="stack-sm" aria-label="Scope">
          <div className="section-head">
            <h2 className="emphasis">What we are building</h2>
          </div>
          <ScopeView brief={project.scopeBrief} items={scopeItems} />
        </section>
      ) : null}

      <div className={styles.board}>
        <section className={`${styles.section} ${styles.sLatest}`}>
          <div className="section-head">
            <h2 className="emphasis">Latest update</h2>
          </div>
          {latest ? (
            <SpringCard hoverY={0} className={`panel ${styles.update}`}>
              <div className={styles.updateHead}>
                <h3>{latest.title}</h3>
                <span className="muted" style={{ fontSize: 12 }}>
                  <LocalTime value={latest.publishedAt} dateOnly />
                </span>
              </div>
              <MarkdownBody content={latest.body} />
            </SpringCard>
          ) : (
            <p className="empty">
              No updates posted yet. The first one lands when work starts.
            </p>
          )}

          {earlier.length > 0 ? (
            <div className={styles.earlierBlock}>
              <p className="section-kicker">Earlier</p>
              {earlier.map((update) => (
                <details key={update.id} className={styles.earlier}>
                  <summary>
                    <span>{update.title}</span>
                    <span className="muted" style={{ fontSize: 12 }}>
                      <LocalTime value={update.publishedAt} dateOnly />
                    </span>
                  </summary>
                  <div className={styles.earlierBody}>
                    <MarkdownBody content={update.body} />
                  </div>
                </details>
              ))}
            </div>
          ) : null}
        </section>

        <aside className={styles.rail}>
          <section className={`${styles.section} ${styles.sMilestones}`}>
            <div className="section-head">
              <h2>Milestones</h2>
            </div>
            {milestones.length === 0 ? (
              <p className="empty">Milestones appear once the plan is set.</p>
            ) : (
              <ol className={styles.milestones}>
                {milestones.map((m) => (
                  <li
                    key={m.id}
                    className={`${styles.milestone}${m.status === 'upcoming' ? ` ${styles.upcoming}` : ''}${m.status === 'in_progress' ? ` ${styles.current}` : ''}`}
                  >
                    <span className={styles.marker} aria-hidden="true">
                      {m.status === 'done' ? (
                        <svg
                          className={styles.check}
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                        >
                          <path
                            d="M3 8.5l3.2 3.2L13 4.8"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : m.status === 'in_progress' ? (
                        <span className={styles.dot} />
                      ) : (
                        <span className={styles.hollow} />
                      )}
                    </span>
                    <div>
                      <div className={styles.milestoneTitle}>{m.title}</div>
                      <div className={styles.milestoneMeta}>
                        {m.status === 'done' && m.completedAt ? (
                          <>
                            Done <LocalTime value={m.completedAt} dateOnly />
                          </>
                        ) : m.status === 'in_progress' ? (
                          <>
                            In progress
                            {m.dueDate ? (
                              <>
                                {' · Due '}
                                <LocalTime value={m.dueDate} dateOnly />
                              </>
                            ) : null}
                          </>
                        ) : m.dueDate ? (
                          <>
                            Due <LocalTime value={m.dueDate} dateOnly />
                          </>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className={`${styles.section} ${styles.sFiles}`}>
            <ProjectFiles
              projectId={project.id}
              files={files}
              canDeleteAny={viewer.role === 'admin'}
              viewerId={viewer.id}
            />
          </section>

          <section className={`${styles.section} ${styles.sTickets}`}>
            <div className="section-head">
              <h2>Questions</h2>
              <Link className="link-quiet" href={`/p/${project.id}/tickets/new`}>
                Ask something
              </Link>
            </div>
            {tickets.length === 0 ? (
              <p className="empty">Nothing open. Ask anything.</p>
            ) : (
              <>
                {openTickets.length > 0 ? (
                  <div className="list">
                    {openTickets.map((ticket) => (
                      <TicketRow key={ticket.id} ticket={ticket} projectId={project.id} />
                    ))}
                  </div>
                ) : (
                  <p className="empty">Nothing open. Ask anything.</p>
                )}
                {resolvedTickets.length > 0 ? (
                  <details className={styles.resolved}>
                    <summary>Resolved ({resolvedTickets.length})</summary>
                    <div className="list" style={{ marginTop: 8 }}>
                      {resolvedTickets.map((ticket) => (
                        <TicketRow key={ticket.id} ticket={ticket} projectId={project.id} />
                      ))}
                    </div>
                  </details>
                ) : null}
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
