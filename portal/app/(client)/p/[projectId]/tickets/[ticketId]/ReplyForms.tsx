'use client'

import ActionForm, { FieldError } from '@/components/ActionForm'
import { addMessageAction, setTicketStatusAction } from '@/lib/actions/tickets'

export default function ReplyForms({
  ticketId,
  status,
  readOnly,
}: {
  ticketId: string
  status: string
  readOnly: boolean
}) {
  return (
    <div className="stack-sm">
      <ActionForm
        action={addMessageAction}
        hidden={{ ticketId }}
        submitLabel="Reply"
        pendingLabel="Sending…"
        submitClassName="btn primary"
        resetOnSuccess
        successMessage="Reply sent."
        disabled={readOnly}
      >
        <div className="field-group">
          <label htmlFor="body">Your reply</label>
          <textarea
            id="body"
            name="body"
            className="field"
            disabled={readOnly}
            aria-describedby="body-error"
          />
          <FieldError name="body" />
        </div>
        {status === 'done' ? (
          <p className="muted" style={{ fontSize: 14 }}>
            Replying reopens this.
          </p>
        ) : null}
      </ActionForm>

      {status !== 'done' ? (
        <ActionForm
          action={setTicketStatusAction}
          hidden={{ ticketId, status: 'done' }}
          submitLabel="Mark as resolved"
          pendingLabel="Saving…"
          submitClassName="btn ghost"
          disabled={readOnly}
        />
      ) : null}
    </div>
  )
}
