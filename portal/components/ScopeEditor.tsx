'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import ActionForm, { FieldError } from './ActionForm'
import {
  deleteScopeItemAction,
  reorderScopeItemAction,
  setScopeItemStatusAction,
  updateScopeBriefAction,
  upsertScopeItemAction,
} from '@/lib/actions/admin'
import type { ScopeStatus } from '@/lib/labels'

type Item = {
  id: string
  area: string | null
  title: string
  detail: string | null
  status: string
  position: number
}

const SEGMENTS: Array<{ value: ScopeStatus; label: string; tone?: 'blue' | 'green' }> = [
  { value: 'planned', label: 'Planned' },
  { value: 'building', label: 'Building', tone: 'blue' },
  { value: 'done', label: 'Done', tone: 'green' },
]

function StatusSegmented({
  projectId,
  itemId,
  current,
}: {
  projectId: string
  itemId: string
  current: string
}) {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [, startTransition] = useTransition()
  // Apple §1 & §3: Instant optimistic response, interruptible at any moment (never lock input)
  const [optimistic, setOptimistic] = useState(current)

  useEffect(() => {
    setOptimistic(current)
  }, [current])

  function pick(next: ScopeStatus) {
    if (next === optimistic) return
    setOptimistic(next)
    const fd = new FormData()
    fd.set('id', itemId)
    fd.set('projectId', projectId)
    fd.set('status', next)
    startTransition(async () => {
      await setScopeItemStatusAction(fd)
      router.refresh()
    })
  }

  return (
    <div className="scope-seg" role="group" aria-label="Deliverable status">
      {SEGMENTS.map((seg) => {
        const active = optimistic === seg.value
        return (
          <button
            key={seg.value}
            type="button"
            data-active={active ? 'true' : 'false'}
            data-tone={seg.tone ?? 'default'}
            onClick={() => pick(seg.value)}
          >
            {active ? (
              <motion.span
                layoutId={`scope-seg-${itemId}`}
                className="scope-seg-thumb"
                transition={
                  reduceMotion
                    ? { duration: 0.14 }
                    : { type: 'spring', bounce: 0, duration: 0.32 }
                }
              />
            ) : null}
            <span>{seg.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function ScopeEditor({
  projectId,
  brief,
  items,
}: {
  projectId: string
  brief: string
  items: Item[]
}) {
  const doneCount = items.filter((i) => i.status === 'done').length
  const buildingCount = items.filter((i) => i.status === 'building').length

  return (
    <div className="stack-sm" style={{ gap: 16 }}>
      <div className="section-head">
        <h2 className="emphasis">Scope</h2>
        <span className="count">
          {items.length === 0
            ? 'Visible to client'
            : `${doneCount} / ${items.length} done · ${buildingCount} building`}
        </span>
      </div>

      {/* Fast add row — add several deliverables quickly */}
      <div className="panel stack-sm">
        <h3>Add something you are making</h3>
        <ActionForm
          action={upsertScopeItemAction}
          hidden={{ projectId }}
          submitLabel="Add deliverable"
          pendingLabel="Adding…"
          submitClassName="btn primary"
          resetOnSuccess
          successMessage="Added."
        >
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div className="field-group" style={{ flex: '1 1 140px' }}>
              <label htmlFor="scope-new-area">Part / area (optional)</label>
              <input
                id="scope-new-area"
                name="area"
                className="field"
                type="text"
                placeholder="Website, Booking, Admin…"
              />
            </div>
            <div className="field-group" style={{ flex: '2 1 240px' }}>
              <label htmlFor="scope-new-title">What you are making</label>
              <input
                id="scope-new-title"
                name="title"
                className="field"
                type="text"
                placeholder="Homepage with booking flow"
              />
              <FieldError name="title" />
            </div>
            <div className="field-group" style={{ flex: '1 1 130px' }}>
              <label htmlFor="scope-new-status">Status</label>
              <select
                id="scope-new-status"
                name="status"
                className="field"
                defaultValue="planned"
              >
                <option value="planned">Planned</option>
                <option value="building">Building</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
          <div className="field-group">
            <label htmlFor="scope-new-detail">Short note for client (optional)</label>
            <input
              id="scope-new-detail"
              name="detail"
              className="field"
              type="text"
              placeholder="What’s included or how we’ll know it’s done"
            />
          </div>
        </ActionForm>
      </div>

      {/* Deliverables board — one-click sliding spring status, expand to edit text */}
      {items.length > 0 ? (
        <div className="list">
          {items.map((item, index) => (
            <div key={item.id} className="list-row">
              <div style={{ minWidth: 0 }}>
                {item.area ? <span className="scope-area">{item.area}</span> : null}
                <div className="list-row-title">{item.title}</div>
                {item.detail ? <div className="list-row-sub">{item.detail}</div> : null}

                <details style={{ marginTop: 8 }}>
                  <summary
                    className="link-quiet"
                    style={{ cursor: 'pointer', listStyle: 'none' }}
                  >
                    Edit
                  </summary>
                  <div className="stack-sm" style={{ paddingTop: 12, maxWidth: 520 }}>
                    <ActionForm
                      action={upsertScopeItemAction}
                      hidden={{
                        id: item.id,
                        projectId,
                        position: String(item.position),
                        status: item.status,
                      }}
                      submitLabel="Save"
                      pendingLabel="Saving…"
                      submitClassName="btn ghost compact"
                      successMessage="Saved."
                    >
                      <div className="field-group">
                        <label htmlFor={`sc-area-${item.id}`}>Part / area</label>
                        <input
                          id={`sc-area-${item.id}`}
                          name="area"
                          className="field"
                          defaultValue={item.area ?? ''}
                        />
                      </div>
                      <div className="field-group">
                        <label htmlFor={`sc-title-${item.id}`}>Title</label>
                        <input
                          id={`sc-title-${item.id}`}
                          name="title"
                          className="field"
                          defaultValue={item.title}
                        />
                        <FieldError name="title" />
                      </div>
                      <div className="field-group">
                        <label htmlFor={`sc-detail-${item.id}`}>Detail</label>
                        <input
                          id={`sc-detail-${item.id}`}
                          name="detail"
                          className="field"
                          defaultValue={item.detail ?? ''}
                        />
                      </div>
                    </ActionForm>
                    <div className="row">
                      <ActionForm
                        action={reorderScopeItemAction}
                        hidden={{ projectId, scopeItemId: item.id, direction: 'up' }}
                        submitLabel="Move up"
                        pendingLabel="…"
                        submitClassName="btn text"
                        disabled={index === 0}
                      />
                      <ActionForm
                        action={reorderScopeItemAction}
                        hidden={{ projectId, scopeItemId: item.id, direction: 'down' }}
                        submitLabel="Move down"
                        pendingLabel="…"
                        submitClassName="btn text"
                        disabled={index === items.length - 1}
                      />
                      <ActionForm
                        action={deleteScopeItemAction}
                        hidden={{ projectId, id: item.id }}
                        submitLabel="Remove"
                        pendingLabel="…"
                        submitClassName="btn text"
                        confirm={`Remove “${item.title}” from scope?`}
                      />
                    </div>
                  </div>
                </details>
              </div>

              <div className="list-row-meta">
                <StatusSegmented
                  projectId={projectId}
                  itemId={item.id}
                  current={item.status}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Optional notes/boundaries — secondary, never the main thing */}
      <details className="panel" style={{ padding: '14px 18px' }}>
        <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
          Engagement notes &amp; boundaries (optional)
        </summary>
        <div style={{ paddingTop: 12 }}>
          <ActionForm
            action={updateScopeBriefAction}
            hidden={{ projectId }}
            submitLabel="Save notes"
            pendingLabel="Saving…"
            submitClassName="btn ghost compact"
            successMessage="Saved."
          >
            <div className="field-group">
              <textarea
                id="scopeBrief"
                name="scopeBrief"
                className="field"
                rows={4}
                defaultValue={brief}
                placeholder="Optional context or out-of-scope boundaries."
              />
              <FieldError name="scopeBrief" />
            </div>
          </ActionForm>
        </div>
      </details>
    </div>
  )
}
