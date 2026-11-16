import Link from 'next/link'
import ActionForm, { FieldError } from '@/components/ActionForm'
import LocalTime from '@/components/LocalTime'
import { createOrganizationAction } from '@/lib/actions/admin'
import { requireAdmin } from '@/lib/auth/viewer'
import { listOrganizations } from '@/lib/data/admin'

export const instant = false

export default async function ClientsPage() {
  const viewer = await requireAdmin()
  const organizations = await listOrganizations(viewer)

  return (
    <div className="board">
      <header className="page-header">
        <h1>Clients</h1>
        <p>Contacts, notes, and what is active across engagements.</p>
      </header>

      {organizations.length === 0 ? (
        <p className="empty">No clients yet. Add the first one below.</p>
      ) : (
        <div className="list">
          {organizations.map((org) => (
            <Link key={org.id} href={`/admin/clients/${org.id}`} className="list-row">
              <div style={{ minWidth: 0 }}>
                <div className="list-row-title">{org.name}</div>
                <div className="list-row-sub">
                  {org.primaryContactName
                    ? `${org.primaryContactName} · ${org.primaryContactEmail}`
                    : 'No contacts yet'}
                  {org.hasNotes ? ' · Notes' : ''}
                </div>
              </div>
              <div className="list-row-meta-stack">
                <span>
                  {org.projectCount} {org.projectCount === 1 ? 'project' : 'projects'}
                  {org.openTicketCount > 0
                    ? ` · ${org.openTicketCount} open`
                    : ''}
                </span>
                {org.waitingOnClientCount > 0 ? (
                  <span className="status blue">
                    {org.waitingOnClientCount} waiting on them
                  </span>
                ) : (
                  <span>Clear with them</span>
                )}
                <span>
                  {org.lastActivityAt ? (
                    <>
                      Active <LocalTime value={org.lastActivityAt} dateOnly />
                    </>
                  ) : (
                    'No activity yet'
                  )}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <section className="stack-sm" style={{ maxWidth: 440 }}>
        <div className="section-head">
          <h2>New client</h2>
        </div>
        <div className="panel">
          <ActionForm
            action={createOrganizationAction}
            submitLabel="Create client"
            pendingLabel="Creating…"
            submitClassName="btn primary"
            successHref="/admin/clients/{id}"
          >
            <div className="field-group">
              <label htmlFor="name">Organisation name</label>
              <input id="name" name="name" className="field" type="text" maxLength={120} />
              <FieldError name="name" />
            </div>
          </ActionForm>
        </div>
      </section>
    </div>
  )
}
