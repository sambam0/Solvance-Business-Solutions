import Link from 'next/link'
import { notFound } from 'next/navigation'
import LocalTime from '@/components/LocalTime'
import StatusPill from '@/components/StatusPill'
import { requireViewer } from '@/lib/auth/viewer'
import { getTicketThread } from '@/lib/data/tickets'
import { ticketStatusLabelClient, ticketTone, ticketTypeLabel } from '@/lib/ui'
import ReplyForms from './ReplyForms'

export default async function ClientTicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string; ticketId: string }>
  searchParams: Promise<{ sent?: string }>
}) {
  const { projectId, ticketId } = await params
  const { sent } = await searchParams
  const viewer = await requireViewer()
  const thread = await getTicketThread(viewer, ticketId, { includeInternal: false })
  if (!thread || thread.ticket.projectId !== projectId) notFound()

  const { ticket, messages } = thread
  const isAdmin = viewer.role === 'admin'

  return (
    <div className="stack" style={{ maxWidth: 720 }}>
      <div>
        <Link href={`/p/${projectId}`} className="muted" style={{ fontSize: 14 }}>
          Back to {ticket.projectName}
        </Link>
      </div>

      <header className="stack-sm">
        <h1>{ticket.title}</h1>
        <div className="row">
          <StatusPill
            label={ticketStatusLabelClient(ticket.status)}
            tone={ticketTone(ticket.status)}
          />
          <span className="mono muted" style={{ fontSize: 12 }}>
            {ticketTypeLabel(ticket.type)}
          </span>
        </div>
      </header>

      {sent === '1' ? (
        <p className="panel-soft" role="status">
          Sent. You will get an email when we reply.
        </p>
      ) : null}

      <section className="stack-sm" aria-label="Messages">
        {messages.map((message) => (
          <article
            key={message.id}
            className={message.authorRole === 'admin' ? 'message-admin' : 'message-client'}
          >
            <div className="row" style={{ gap: 8, marginBottom: 6 }}>
              <strong>{message.authorName}</strong>
              <span className="mono muted" style={{ fontSize: 12 }}>
                <LocalTime value={message.createdAt} />
              </span>
            </div>
            <p className="pre-wrap">{message.body}</p>
          </article>
        ))}
      </section>

      {isAdmin ? (
        <p className="internal-note">
          You are viewing this as a client. Replying and resolving are disabled; use the admin thread.{' '}
          <Link href={`/admin/tickets/${ticket.id}`} style={{ textDecoration: 'underline' }}>
            Open in admin
          </Link>
        </p>
      ) : null}

      <ReplyForms ticketId={ticket.id} status={ticket.status} readOnly={isAdmin} />
    </div>
  )
}
