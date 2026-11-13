import Link from 'next/link'
import ActionForm, { FieldError } from '@/components/ActionForm'
import LocalTime from '@/components/LocalTime'
import { createOrganizationAction } from '@/lib/actions/admin'
import { requireAdmin } from '@/lib/auth/viewer'
import { listOrganizations } from '@/lib/data/admin'

export default async function ClientsPage() {
  const viewer = await requireAdmin()
  const organizations = await listOrganizations(viewer)

  return (
    <div className="stack">
      <h1>Clients</h1>

      {organizations.length === 0 ? (
        <p className="ink-2">No clients yet. Add the first one below.</p>
      ) : (
        <div className="surface">
          {organizations.map((org) => (
            <Link key={org.id} href={`/admin/clients/${org.id}`} className="list-row">
              <strong>{org.name}</strong>
              <div className="row mono muted" style={{ fontSize: 12 }}>
                <span>
                  {org.projectCount} {org.projectCount === 1 ? 'project' : 'projects'}
                </span>
                <span>
                  {org.userCount} {org.userCount === 1 ? 'user' : 'users'}
                </span>
                <LocalTime value={org.createdAt} dateOnly />
              </div>
            </Link>
          ))}
        </div>
      )}

      <section className="stack-sm" style={{ maxWidth: 480 }}>
        <h2>New client</h2>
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
