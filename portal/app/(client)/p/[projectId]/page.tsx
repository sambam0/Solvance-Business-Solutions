import Link from 'next/link'
import { notFound } from 'next/navigation'
import LocalTime from '@/components/LocalTime'
import MarkdownBody from '@/components/MarkdownBody'
import SpringCard from '@/components/SpringCard'
import StageTrack from '@/components/StageTrack'
import StatusPill from '@/components/StatusPill'
import ViewAsClientBanner from '@/components/ViewAsClientBanner'
import { requireViewer } from '@/lib/auth/viewer'
import { getProjectView, type ClientProjectView } from '@/lib/data/client'
import {
  measureLabel,
  ticketStatusLabelClient,
  ticketTone,
  ticketTypeLabel,
} from '@/lib/ui'
import styles from './page.module.css'

type Ticket = ClientProjectView['tickets'][number]

function TicketCard({ ticket, projectId }: { ticket: Ticket; projectId: string }) {
  return (
    <SpringCard
      href={`/p/${projectId}/tickets/${ticket.id}`}
      className={styles.ticketCard}
      hoverY={-2}
    >
      <h3>{ticket.title}</h3>
      <div className={styles.ticketMeta}>
        <StatusPill
          label={ticketStatusLabelClient(ticket.status)}
          tone={ticketTone(ticket.status)}
        />
        <span className="mono">{ticketTypeLabel(ticket.type)}</span>
        <LocalTime value={ticket.lastMessageAt} />
      </div>
    </SpringCard>
  )
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const viewer = await requireViewer()
  const view = await getProjectView(viewer, projectId)
  if (!view) notFound()

  const { project, milestones, actionItems, updates, tickets } = view
  const [latest, ...earlier] = updates
  const openTickets = tickets.filter((t) => t.status !== 'done')
  const resolvedTickets = tickets.filter((t) => t.status === 'done')

  return (
    <div className="stack">
      {viewer.role === 'admin' ? (
        <ViewAsClientBanner
          organizationName={project.organizationName}
          projectId={project.id}
        />
      ) : null}

      <header className="stack-sm">
        <h1>{project.name}</h1>
        <p className={`mono ${styles.meta}`}>
          {measureLabel(project.measure)}
          {project.targetDate ? (
            <>
              {' · Target '}
              <LocalTime value={project.targetDate} dateOnly />
            </>
          ) : null}
        </p>
        <StageTrack stage={project.stage} />
      </header>

      <div className={styles.cols}>
        <div className={styles.col}>
          {project.statusLine || project.previewUrl ? (
            <section className={`${styles.section} ${styles.sStatus}`}>
              {project.statusLine ? (
                <h2 className={styles.statusLine}>{project.statusLine}</h2>
              ) : null}
              {project.previewUrl ? (
                <div>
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
            </section>
          ) : null}

          <section className={`${styles.section} ${styles.sLatest}`}>
            <h2>Latest update</h2>
            {latest ? (
              <article className="panel stack-sm">
                <div className={styles.sectionHead}>
                  <h3>{latest.title}</h3>
                  <span className="mono muted" style={{ fontSize: 12 }}>
                    <LocalTime value={latest.publishedAt} dateOnly />
                  </span>
                </div>
                <MarkdownBody content={latest.body} />
              </article>
            ) : (
              <p className="ink-2">
                No updates posted yet. The first one lands when work starts.
              </p>
            )}
          </section>

          {earlier.length > 0 ? (
            <section className={`${styles.section} ${styles.sEarlier}`}>
              <h2>Earlier updates</h2>
              <div>
                {earlier.map((update) => (
                  <details key={update.id} className={styles.earlier}>
                    <summary>
                      <span>{update.title}</span>
                      <span className="mono muted" style={{ fontSize: 12 }}>
                        <LocalTime value={update.publishedAt} dateOnly />
                      </span>
                    </summary>
                    <div className={styles.earlierBody}>
                      <MarkdownBody content={update.body} />
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <div className={styles.col}>
          {actionItems.length > 0 ? (
            <section className={`panel-soft ${styles.section} ${styles.sWaiting}`}>
              <h2>Waiting on you</h2>
              <div>
                {actionItems.map((item) => (
                  <div key={item.id} className={styles.actionItem}>
                    <div>
                      <strong>{item.title}</strong>
                      {item.detail ? <p className="ink-2">{item.detail}</p> : null}
                    </div>
                    <Link
                      className="btn ghost"
                      href={`/p/${project.id}/tickets/new?summary=${encodeURIComponent(`Re: ${item.title}`)}`}
                    >
                      Reply
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className={`${styles.section} ${styles.sMilestones}`}>
            <h2>Milestones</h2>
            {milestones.length === 0 ? (
              <p className="ink-2">Milestones appear here once the plan is set.</p>
            ) : (
              <ol className={styles.milestones}>
                {milestones.map((m) => (
                  <li
                    key={m.id}
                    className={`${styles.milestone}${m.status === 'upcoming' ? ` ${styles.upcoming}` : ''}`}
                  >
                    <span className={styles.marker}>
                      {m.status === 'done' ? (
                        <svg
                          className={styles.check}
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-label="Done"
                          role="img"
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
                        <span className={styles.dot} role="img" aria-label="In progress" />
                      ) : (
                        <span className={styles.hollow} role="img" aria-label="Upcoming" />
                      )}
                    </span>
                    <div>
                      <div>{m.title}</div>
                      <div className={`mono ${styles.milestoneMeta}`}>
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

          <section className={`${styles.section} ${styles.sTickets}`}>
            <h2>Questions and requests</h2>
            <div>
              <Link className="btn primary" href={`/p/${project.id}/tickets/new`}>
                Ask a question or request a change
              </Link>
            </div>
            {tickets.length === 0 ? (
              <p className="ink-2">Nothing open. Ask anything, small questions included.</p>
            ) : (
              <>
                {openTickets.length > 0 ? (
                  <div className="stack-sm">
                    {openTickets.map((ticket) => (
                      <TicketCard key={ticket.id} ticket={ticket} projectId={project.id} />
                    ))}
                  </div>
                ) : (
                  <p className="ink-2">Nothing open. Ask anything, small questions included.</p>
                )}
                {resolvedTickets.length > 0 ? (
                  <details className={styles.resolved}>
                    <summary>Resolved ({resolvedTickets.length})</summary>
                    <div className={styles.resolvedList}>
                      {resolvedTickets.map((ticket) => (
                        <TicketCard key={ticket.id} ticket={ticket} projectId={project.id} />
                      ))}
                    </div>
                  </details>
                ) : null}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
