import Link from 'next/link'
import { notFound } from 'next/navigation'
import ActionForm, { FieldError } from '@/components/ActionForm'
import LocalTime from '@/components/LocalTime'
import StatusPill from '@/components/StatusPill'
import { addMessageAction, adminSetTicketStatusAction } from '@/lib/actions/tickets'
import { requireAdmin } from '@/lib/auth/viewer'
import { getTicketThread } from '@/lib/data/tickets'
import { TICKET_STATUS_LABELS_ADMIN } from '@/lib/labels'
import { ticketStatusLabelAdmin, ticketTone, ticketTypeLabel } from '@/lib/ui'

const STATUS_OPTIONS = Object.entries(TICKET_STATUS_LABELS_ADMIN)

export default async function AdminTicketPage({
  params,
}: {
  params: Promise<{ ticketId: string }>
}) {
  const { ticketId } = await params
  const viewer = await requireAdmin()
  const thread = await getTicketThread(viewer, ticketId, { includeInternal: true })
  if (!thread) notFound()

  const { ticket, messages } = thread

  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <div>
        <Link
          href={`/admin/projects/${ticket.projectId}`}
          className="muted"
          style={{ fontSize: 14 }}
        >
          {ticket.organizationName} · {ticket.projectName}
        </Link>
      </div>

      <header className="stack-sm">
        <h1>{ticket.title}</h1>
        <div className="row">
          <StatusPill
            label={ticketStatusLabelAdmin(ticket.status)}
            tone={ticketTone(ticket.status)}
          />
          <span className="mono muted" style={{ fontSize: 12 }}>
            {ticketTypeLabel(ticket.type)}
          </span>
          <Link
            href={`/p/${ticket.projectId}/tickets/${ticket.id}`}
            className="muted"
            style={{ fontSize: 14, textDecoration: 'underline' }}
          >
            View as client
          </Link>
        </div>
      </header>

      <section className="stack-sm" aria-label="Messages">
        {messages.map((message) => {
          const className = message.isInternal
            ? 'internal-note'
            : message.authorRole === 'admin'
              ? 'message-admin'
              : 'message-client'
          return (
            <article key={message.id} className={className}>
              <div className="row" style={{ gap: 8, marginBottom: 6 }}>
                <strong>{message.authorName}</strong>
                <span className="mono muted" style={{ fontSize: 12 }}>
                  <LocalTime value={message.createdAt} />
                </span>
                {message.isInternal ? (
                  <span className="mono" style={{ fontSize: 12 }}>
                    Internal note, not visible to client
                  </span>
                ) : null}
              </div>
              <p className="pre-wrap">{message.body}</p>
            </article>
          )
        })}
      </section>

      <section className="panel stack-sm">
        <h2>Reply</h2>
        <ActionForm
          action={addMessageAction}
          hidden={{ ticketId: ticket.id }}
          submitLabel="Send"
          pendingLabel="Sending…"
          submitClassName="btn primary"
          resetOnSuccess
          successMessage="Sent."
        >
          <fieldset
            className="row"
            style={{ border: 0, padding: 0, minInlineSize: 0, gap: 20 }}
          >
            <legend className="muted" style={{ fontSize: 14, marginBottom: 6 }}>
              Visibility
            </legend>
            <label className="row" style={{ gap: 8 }}>
              <input type="radio" name="isInternal" value="false" defaultChecked />
              Reply to client
            </label>
            <label className="row" style={{ gap: 8 }}>
              <input type="radio" name="isInternal" value="true" />
              Internal note
            </label>
          </fieldset>
          <div className="field-group">
            <label htmlFor="body">Message</label>
            <textarea id="body" name="body" className="field" />
            <FieldError name="body" />
          </div>
          <div className="field-group" style={{ maxWidth: 280 }}>
            <label htmlFor="nextStatus">Then set status to</label>
            <select
              id="nextStatus"
              name="nextStatus"
              className="field"
              defaultValue="waiting_on_client"
            >
              {STATUS_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <p className="muted" style={{ fontSize: 13 }}>
              Ignored for internal notes.
            </p>
          </div>
        </ActionForm>
      </section>

      <section className="panel stack-sm">
        <h2>Status</h2>
        <ActionForm
          action={adminSetTicketStatusAction}
          hidden={{ ticketId: ticket.id }}
          submitLabel="Update status"
          pendingLabel="Saving…"
          submitClassName="btn ghost"
          successMessage="Status updated."
          className="stack-sm"
        >
          <div className="field-group" style={{ maxWidth: 280 }}>
            <label htmlFor="status">Status</label>
            <select
              key={ticket.status}
              id="status"
              name="status"
              className="field"
              defaultValue={ticket.status}
            >
              {STATUS_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </ActionForm>
      </section>
    </div>
  )
}
