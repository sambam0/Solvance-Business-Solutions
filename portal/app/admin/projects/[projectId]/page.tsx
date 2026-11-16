import Link from 'next/link'
import { notFound } from 'next/navigation'
import ActionForm, { FieldError } from '@/components/ActionForm'
import LocalTime from '@/components/LocalTime'
import ProjectFiles from '@/components/ProjectFiles'
import ScopeEditor from '@/components/ScopeEditor'
import StatusPill from '@/components/StatusPill'
import {
  archiveProjectAction,
  deleteActionItemAction,
  deleteMilestoneAction,
  reorderMilestoneAction,
  updateProjectAction,
  upsertActionItemAction,
  upsertMilestoneAction,
} from '@/lib/actions/admin'
import { requireAdmin } from '@/lib/auth/viewer'
import { getAdminProject, getOrganizationUsers } from '@/lib/data/admin'
import { listProjectFiles } from '@/lib/data/files'
import { MEASURE_LABELS, STAGE_LABELS, STAGE_ORDER } from '@/lib/labels'
import {
  ageLabel,
  ticketStatusLabelAdmin,
  ticketTone,
  ticketTypeLabel,
} from '@/lib/ui'
import StatusLineField from './StatusLineField'
import UpdateEditor from './UpdateEditor'

export const instant = false

const MILESTONE_STATUS = [
  ['upcoming', 'Upcoming'],
  ['in_progress', 'In progress'],
  ['done', 'Done'],
] as const

export default async function AdminProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const viewer = await requireAdmin()
  const [data, files] = await Promise.all([
    getAdminProject(viewer, projectId),
    listProjectFiles(viewer, projectId),
  ])
  if (!data || !files) notFound()

  const {
    project,
    organizationName,
    milestones,
    actionItems,
    scopeItems,
    updates,
    tickets,
  } = data
  const orgUsers = await getOrganizationUsers(viewer, project.organizationId)
  const recipientCount = orgUsers.length

  const drafts = updates.filter((u) => !u.publishedAt)
  const published = updates.filter((u) => u.publishedAt)
  const archived = project.archivedAt !== null

  return (
    <div className="stack">
      <div>
        <Link
          href={`/admin/clients/${project.organizationId}`}
          className="muted"
          style={{ fontSize: 14 }}
        >
          {organizationName}
        </Link>
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>{project.name}</h1>
        {archived ? <span className="status mute">Archived</span> : null}
      </div>

      {/* Details */}
      <section className="panel stack-sm">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>Details</h2>
          <Link className="btn ghost" href={`/p/${project.id}`}>
            View as client
          </Link>
        </div>
        <ActionForm
          action={updateProjectAction}
          hidden={{ projectId: project.id }}
          submitLabel="Save details"
          pendingLabel="Saving…"
          submitClassName="btn primary"
          successMessage="Saved."
        >
          <div className="field-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              className="field"
              type="text"
              maxLength={120}
              defaultValue={project.name}
            />
            <FieldError name="name" />
          </div>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div className="field-group" style={{ flex: '1 1 200px' }}>
              <label htmlFor="measure">Measure</label>
              <select id="measure" name="measure" className="field" defaultValue={project.measure}>
                {Object.entries(MEASURE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <FieldError name="measure" />
            </div>
            <div className="field-group" style={{ flex: '1 1 200px' }}>
              <label htmlFor="stage">Stage</label>
              <select id="stage" name="stage" className="field" defaultValue={project.stage}>
                {STAGE_ORDER.map((stage) => (
                  <option key={stage} value={stage}>
                    {STAGE_LABELS[stage]}
                  </option>
                ))}
              </select>
              <FieldError name="stage" />
            </div>
          </div>
          <StatusLineField defaultValue={project.statusLine} />
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div className="field-group" style={{ flex: '2 1 280px' }}>
              <label htmlFor="previewUrl">Preview URL</label>
              <input
                id="previewUrl"
                name="previewUrl"
                className="field"
                type="text"
                inputMode="url"
                placeholder="https://"
                defaultValue={project.previewUrl ?? ''}
              />
              <FieldError name="previewUrl" />
            </div>
            <div className="field-group" style={{ flex: '1 1 180px' }}>
              <label htmlFor="targetDate">Target date</label>
              <input
                id="targetDate"
                name="targetDate"
                className="field"
                type="date"
                defaultValue={project.targetDate ?? ''}
              />
              <FieldError name="targetDate" />
            </div>
          </div>
        </ActionForm>
      </section>

      {/* Scope — shared deliverables board */}
      <section>
        <ScopeEditor
          projectId={project.id}
          brief={project.scopeBrief ?? ''}
          items={scopeItems}
        />
      </section>

      {/* Updates */}
      <section className="stack-sm">
        <h2>Updates</h2>
        <div className="panel stack-sm">
          <h3>New update</h3>
          <UpdateEditor
            projectId={project.id}
            organizationName={organizationName}
            recipientCount={recipientCount}
          />
        </div>

        {drafts.length > 0 ? (
          <div className="stack-sm">
            <h3>Drafts</h3>
            {drafts.map((u) => (
              <details key={u.id} className="panel">
                <summary style={{ cursor: 'pointer', fontWeight: 500 }}>
                  {u.title} <span className="status mute">Draft</span>
                </summary>
                <div style={{ paddingTop: 'var(--sp-sm)' }}>
                  <UpdateEditor
                    projectId={project.id}
                    organizationName={organizationName}
                    recipientCount={recipientCount}
                    update={{ id: u.id, title: u.title, body: u.body, published: false }}
                  />
                </div>
              </details>
            ))}
          </div>
        ) : null}

        {published.length > 0 ? (
          <div className="stack-sm">
            <h3>Published</h3>
            {published.map((u) => (
              <details key={u.id} className="panel">
                <summary style={{ cursor: 'pointer', fontWeight: 500 }}>
                  {u.title}{' '}
                  <span className="mono muted" style={{ fontSize: 12 }}>
                    {u.publishedAt ? <LocalTime value={u.publishedAt} dateOnly /> : null}
                  </span>
                </summary>
                <div style={{ paddingTop: 'var(--sp-sm)' }}>
                  <p className="muted" style={{ fontSize: 14, marginBottom: 'var(--sp-sm)' }}>
                    Editing a published update does not email anyone again.
                  </p>
                  <UpdateEditor
                    projectId={project.id}
                    organizationName={organizationName}
                    recipientCount={recipientCount}
                    update={{ id: u.id, title: u.title, body: u.body, published: true }}
                  />
                </div>
              </details>
            ))}
          </div>
        ) : null}
      </section>

      {/* Milestones */}
      <section className="stack-sm">
        <h2>Milestones</h2>
        {milestones.length === 0 ? <p className="ink-2">No milestones yet.</p> : null}
        {milestones.map((m, index) => (
          <div key={m.id} className="panel stack-sm" style={{ padding: 'var(--sp-sm)' }}>
            <ActionForm
              action={upsertMilestoneAction}
              hidden={{ id: m.id, projectId: project.id }}
              submitLabel="Save"
              pendingLabel="Saving…"
              submitClassName="btn ghost"
              successMessage="Saved."
              className="stack-sm"
            >
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <div className="field-group" style={{ flex: '3 1 220px' }}>
                  <label htmlFor={`m-${m.id}-title`}>Title</label>
                  <input
                    id={`m-${m.id}-title`}
                    name="title"
                    className="field"
                    type="text"
                    defaultValue={m.title}
                  />
                  <FieldError name="title" />
                </div>
                <div className="field-group" style={{ flex: '1 1 150px' }}>
                  <label htmlFor={`m-${m.id}-status`}>Status</label>
                  <select
                    id={`m-${m.id}-status`}
                    name="status"
                    className="field"
                    defaultValue={m.status}
                  >
                    {MILESTONE_STATUS.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field-group" style={{ flex: '1 1 160px' }}>
                  <label htmlFor={`m-${m.id}-due`}>Due date</label>
                  <input
                    id={`m-${m.id}-due`}
                    name="dueDate"
                    className="field"
                    type="date"
                    defaultValue={m.dueDate ?? ''}
                  />
                </div>
              </div>
            </ActionForm>
            <div className="row">
              <ActionForm
                action={reorderMilestoneAction}
                hidden={{ projectId: project.id, milestoneId: m.id, direction: 'up' }}
                submitLabel="Move up"
                submitClassName="btn ghost"
                disabled={index === 0}
                className="row"
              />
              <ActionForm
                action={reorderMilestoneAction}
                hidden={{ projectId: project.id, milestoneId: m.id, direction: 'down' }}
                submitLabel="Move down"
                submitClassName="btn ghost"
                disabled={index === milestones.length - 1}
                className="row"
              />
              <ActionForm
                action={deleteMilestoneAction}
                hidden={{ projectId: project.id, id: m.id }}
                submitLabel="Delete"
                submitClassName="btn ghost"
                confirm={`Delete milestone "${m.title}"?`}
                className="row"
              />
            </div>
          </div>
        ))}

        <div className="panel">
          <h3 style={{ marginBottom: 'var(--sp-sm)' }}>Add milestone</h3>
          <ActionForm
            action={upsertMilestoneAction}
            hidden={{ projectId: project.id }}
            submitLabel="Add milestone"
            pendingLabel="Adding…"
            submitClassName="btn primary"
            resetOnSuccess
          >
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <div className="field-group" style={{ flex: '3 1 220px' }}>
                <label htmlFor="m-new-title">Title</label>
                <input id="m-new-title" name="title" className="field" type="text" />
                <FieldError name="title" />
              </div>
              <div className="field-group" style={{ flex: '1 1 150px' }}>
                <label htmlFor="m-new-status">Status</label>
                <select id="m-new-status" name="status" className="field" defaultValue="upcoming">
                  {MILESTONE_STATUS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group" style={{ flex: '1 1 160px' }}>
                <label htmlFor="m-new-due">Due date</label>
                <input id="m-new-due" name="dueDate" className="field" type="date" />
              </div>
            </div>
          </ActionForm>
        </div>
      </section>

      {/* Action items */}
      <section className="stack-sm">
        <h2>Waiting on client</h2>
        {actionItems.length === 0 ? <p className="ink-2">Nothing waiting on the client.</p> : null}
        {actionItems.map((item) => (
          <div key={item.id} className="panel stack-sm" style={{ padding: 'var(--sp-sm)' }}>
            <ActionForm
              action={upsertActionItemAction}
              hidden={{ id: item.id, projectId: project.id }}
              submitLabel="Save"
              pendingLabel="Saving…"
              submitClassName="btn ghost"
              successMessage="Saved."
              className="stack-sm"
            >
              <div className="field-group">
                <label htmlFor={`a-${item.id}-title`}>Title</label>
                <input
                  id={`a-${item.id}-title`}
                  name="title"
                  className="field"
                  type="text"
                  defaultValue={item.title}
                />
                <FieldError name="title" />
              </div>
              <div className="field-group">
                <label htmlFor={`a-${item.id}-detail`}>Detail</label>
                <input
                  id={`a-${item.id}-detail`}
                  name="detail"
                  className="field"
                  type="text"
                  defaultValue={item.detail ?? ''}
                />
                <FieldError name="detail" />
              </div>
              <label className="row" style={{ gap: 8 }}>
                <input type="checkbox" name="done" value="true" defaultChecked={item.done} />
                Done
              </label>
            </ActionForm>
            <div className="row">
              {!item.done ? (
                <ActionForm
                  action={upsertActionItemAction}
                  hidden={{
                    id: item.id,
                    projectId: project.id,
                    title: item.title,
                    detail: item.detail ?? '',
                    done: 'true',
                  }}
                  submitLabel="Mark done"
                  submitClassName="btn ghost"
                  className="row"
                />
              ) : null}
              <ActionForm
                action={deleteActionItemAction}
                hidden={{ projectId: project.id, id: item.id }}
                submitLabel="Delete"
                submitClassName="btn ghost"
                confirm={`Delete "${item.title}"?`}
                className="row"
              />
            </div>
          </div>
        ))}

        <div className="panel">
          <h3 style={{ marginBottom: 'var(--sp-sm)' }}>Add item</h3>
          <ActionForm
            action={upsertActionItemAction}
            hidden={{ projectId: project.id }}
            submitLabel="Add item"
            pendingLabel="Adding…"
            submitClassName="btn primary"
            resetOnSuccess
          >
            <div className="field-group">
              <label htmlFor="a-new-title">Title</label>
              <input id="a-new-title" name="title" className="field" type="text" />
              <FieldError name="title" />
            </div>
            <div className="field-group">
              <label htmlFor="a-new-detail">Detail</label>
              <input id="a-new-detail" name="detail" className="field" type="text" />
              <FieldError name="detail" />
            </div>
          </ActionForm>
        </div>
      </section>

      <section className="stack-sm">
        <ProjectFiles
          projectId={project.id}
          files={files}
          canDeleteAny
          viewerId={viewer.id}
        />
      </section>

      {/* Tickets */}
      <section className="stack-sm">
        <div className="row">
          <h2>Tickets</h2>
          {tickets.needsReplyCount > 0 ? (
            <span className="status blue">{tickets.needsReplyCount} need you</span>
          ) : null}
        </div>
        {tickets.items.length === 0 ? (
          <p className="ink-2">No tickets for this project.</p>
        ) : (
          <div className="list">
            {tickets.items.map((t) => (
              <Link key={t.id} href={`/admin/tickets/${t.id}`} className="list-row">
                <span className="list-row-title">{t.title}</span>
                <div className="list-row-meta">
                  <StatusPill
                    label={ticketStatusLabelAdmin(t.status)}
                    tone={ticketTone(t.status)}
                  />
                  <span>{ticketTypeLabel(t.type)}</span>
                  <span>{ageLabel(t.lastMessageAt)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Archive */}
      <section className="panel stack-sm">
        <h2>Archive project</h2>
        {archived ? (
          <p className="ink-2">This project is archived and hidden from client views.</p>
        ) : (
          <>
            <p className="ink-2">
              Archived projects disappear from client views and the overview.
            </p>
            <ActionForm
              action={archiveProjectAction}
              hidden={{ projectId: project.id }}
              submitLabel="Archive project"
              pendingLabel="Archiving…"
              submitClassName="btn ghost"
              confirm={`Archive "${project.name}"? Clients will no longer see it.`}
              successHref="/admin"
            />
          </>
        )}
      </section>
    </div>
  )
}
