import Link from 'next/link'
import { notFound } from 'next/navigation'
import ActionForm, { FieldError } from '@/components/ActionForm'
import LocalTime from '@/components/LocalTime'
import {
  createProjectAction,
  inviteUserAction,
  resendSignInLinkAction,
  updateOrganizationNotesAction,
} from '@/lib/actions/admin'
import { requireAdmin } from '@/lib/auth/viewer'
import { getOrganization } from '@/lib/data/admin'
import { MEASURE_LABELS } from '@/lib/labels'
import { measureLabel, stageLabel } from '@/lib/ui'

export const instant = false

export default async function OrganizationPage({
  params,
}: {
  params: Promise<{ orgId: string }>
}) {
  const { orgId } = await params
  const viewer = await requireAdmin()
  const data = await getOrganization(viewer, orgId)
  if (!data) notFound()

  const { org, users, projects, openTicketCount, needsYouCount, activity } = data

  return (
    <div className="board">
      <div>
        <Link href="/admin/clients" className="link-quiet">
          All clients
        </Link>
      </div>

      <header className="page-header">
        <h1>{org.name}</h1>
        <p>
          {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          {openTicketCount > 0 ? ` · ${openTicketCount} open tickets` : ''}
          {needsYouCount > 0 ? ` · ${needsYouCount} need you` : ''}
        </p>
      </header>

      <div className="board-split">
        <div className="stack" style={{ gap: 32 }}>
          <section className="stack-sm">
            <div className="section-head">
              <h2 className="emphasis">Private notes</h2>
              <span className="count">Only you see these</span>
            </div>
            <div className="panel">
              <ActionForm
                action={updateOrganizationNotesAction}
                hidden={{ organizationId: org.id }}
                submitLabel="Save notes"
                pendingLabel="Saving…"
                submitClassName="btn primary"
                successMessage="Saved."
              >
                <div className="field-group">
                  <label htmlFor="notes" className="muted" style={{ fontSize: 13 }}>
                    Context, preferences, things to remember
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    className="field"
                    defaultValue={org.notes ?? ''}
                    rows={6}
                    style={{ minHeight: 140 }}
                  />
                  <FieldError name="notes" />
                </div>
              </ActionForm>
              {org.notesUpdatedAt ? (
                <p className="muted" style={{ fontSize: 12, marginTop: 10 }}>
                  Updated <LocalTime value={org.notesUpdatedAt} />
                </p>
              ) : null}
            </div>
          </section>

          <section className="stack-sm">
            <div className="section-head">
              <h2 className="emphasis">Projects</h2>
            </div>
            {projects.length === 0 ? (
              <p className="empty">No projects yet.</p>
            ) : (
              <div className="list">
                {projects.map((p) => (
                  <Link key={p.id} href={`/admin/projects/${p.id}`} className="list-row">
                    <div style={{ minWidth: 0 }}>
                      <div className="list-row-title">{p.name}</div>
                      {p.statusLine ? (
                        <div className="list-row-sub">{p.statusLine}</div>
                      ) : null}
                    </div>
                    <div className="list-row-meta">
                      <span>{measureLabel(p.measure)}</span>
                      <span>{stageLabel(p.stage)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="panel" style={{ maxWidth: 520 }}>
              <h3 style={{ marginBottom: 12 }}>New project</h3>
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
                  <input
                    id="project-name"
                    name="name"
                    className="field"
                    type="text"
                    maxLength={120}
                  />
                  <FieldError name="name" />
                </div>
                <div className="field-group">
                  <label htmlFor="project-measure">Measure</label>
                  <select
                    id="project-measure"
                    name="measure"
                    className="field"
                    defaultValue="website"
                  >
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

        <div className="stack" style={{ gap: 32 }}>
          <section className="stack-sm">
            <div className="section-head">
              <h2>People</h2>
            </div>
            {users.length === 0 ? (
              <p className="empty">No one invited yet.</p>
            ) : (
              <div className="list">
                {users.map((u) => (
                  <div key={u.id} className="list-row" style={{ alignItems: 'center' }}>
                    <div style={{ minWidth: 0 }}>
                      <div className="list-row-title">{u.name}</div>
                      <div className="list-row-sub">{u.email}</div>
                    </div>
                    <ActionForm
                      action={resendSignInLinkAction}
                      hidden={{ userId: u.id }}
                      submitLabel="Resend link"
                      pendingLabel="Sending…"
                      submitClassName="btn ghost compact"
                      successMessage="Sent."
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="panel">
              <h3 style={{ marginBottom: 12 }}>Invite someone</h3>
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
                  <input
                    id="invite-name"
                    name="name"
                    className="field"
                    type="text"
                    autoComplete="off"
                  />
                  <FieldError name="name" />
                </div>
                <div className="field-group">
                  <label htmlFor="invite-email">Email</label>
                  <input
                    id="invite-email"
                    name="email"
                    className="field"
                    type="email"
                    autoComplete="off"
                  />
                  <FieldError name="email" />
                </div>
              </ActionForm>
            </div>
          </section>

          <section className="stack-sm">
            <div className="section-head">
              <h2>Recent activity</h2>
            </div>
            {activity.length === 0 ? (
              <p className="empty">Nothing yet.</p>
            ) : (
              <div className="list">
                {activity.map((item) => (
                  <Link key={item.id} href={item.href} className="list-row">
                    <div style={{ minWidth: 0 }}>
                      <div className="list-row-title">{item.title}</div>
                      <div className="list-row-sub">{item.meta}</div>
                    </div>
                    <div className="list-row-meta">
                      <LocalTime value={item.at} dateOnly />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
