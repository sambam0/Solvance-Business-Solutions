import Link from 'next/link'
import { notFound } from 'next/navigation'
import ActionForm, { FieldError } from '@/components/ActionForm'
import {
  createProjectAction,
  inviteUserAction,
  resendSignInLinkAction,
} from '@/lib/actions/admin'
import { requireAdmin } from '@/lib/auth/viewer'
import { getOrganization } from '@/lib/data/admin'
import { MEASURE_LABELS } from '@/lib/labels'
import { measureLabel, stageLabel } from '@/lib/ui'

export default async function OrganizationPage({
  params,
}: {
  params: Promise<{ orgId: string }>
}) {
  const { orgId } = await params
  const viewer = await requireAdmin()
  const data = await getOrganization(viewer, orgId)
  if (!data) notFound()

  const { org, users, projects } = data

  return (
    <div className="stack">
      <div>
        <Link href="/admin/clients" className="muted" style={{ fontSize: 14 }}>
          All clients
        </Link>
      </div>
      <h1>{org.name}</h1>

      <section className="stack-sm">
        <h2>People</h2>
        {users.length === 0 ? (
          <p className="ink-2">No one invited yet.</p>
        ) : (
          <div className="surface">
            {users.map((u) => (
              <div key={u.id} className="list-row" style={{ alignItems: 'center' }}>
                <div style={{ display: 'grid', minWidth: 0 }}>
                  <strong>{u.name}</strong>
                  <span className="muted" style={{ fontSize: 14 }}>
                    {u.email}
                  </span>
                </div>
                <ActionForm
                  action={resendSignInLinkAction}
                  hidden={{ userId: u.id }}
                  submitLabel="Resend sign-in link"
                  pendingLabel="Sending…"
                  submitClassName="btn ghost"
                  successMessage="Sent."
                  className="row"
                />
              </div>
            ))}
          </div>
        )}

        <div className="panel" style={{ maxWidth: 560 }}>
          <h3 style={{ marginBottom: 'var(--sp-sm)' }}>Invite someone</h3>
          <ActionForm
            action={inviteUserAction}
            hidden={{ organizationId: org.id }}
            submitLabel="Send invite"
            pendingLabel="Sending…"
            submitClassName="btn primary"
            resetOnSuccess
            successMessage="Invite sent."
          >
            <div className="field-group">
              <label htmlFor="invite-name">Name</label>
              <input id="invite-name" name="name" className="field" type="text" autoComplete="off" />
              <FieldError name="name" />
            </div>
            <div className="field-group">
              <label htmlFor="invite-email">Email</label>
              <input id="invite-email" name="email" className="field" type="email" autoComplete="off" />
              <FieldError name="email" />
            </div>
          </ActionForm>
        </div>
      </section>

      <section className="stack-sm">
        <h2>Projects</h2>
        {projects.length === 0 ? (
          <p className="ink-2">No projects yet.</p>
        ) : (
          <div className="surface">
            {projects.map((p) => (
              <Link key={p.id} href={`/admin/projects/${p.id}`} className="list-row">
                <strong>{p.name}</strong>
                <div className="row mono muted" style={{ fontSize: 12 }}>
                  <span>{measureLabel(p.measure)}</span>
                  <span>{stageLabel(p.stage)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="panel" style={{ maxWidth: 560 }}>
          <h3 style={{ marginBottom: 'var(--sp-sm)' }}>New project</h3>
          <ActionForm
            action={createProjectAction}
            hidden={{ organizationId: org.id }}
            submitLabel="Create project"
            pendingLabel="Creating…"
            submitClassName="btn primary"
            successHref="/admin/projects/{id}"
          >
            <div className="field-group">
              <label htmlFor="project-name">Name</label>
              <input id="project-name" name="name" className="field" type="text" maxLength={120} />
              <FieldError name="name" />
            </div>
            <div className="field-group">
              <label htmlFor="project-measure">Measure</label>
              <select id="project-measure" name="measure" className="field" defaultValue="website">
                {Object.entries(MEASURE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <FieldError name="measure" />
            </div>
          </ActionForm>
        </div>
      </section>
    </div>
  )
}
