import LocalTime from './LocalTime'
import MarkdownBody from './MarkdownBody'
import StatusPill from './StatusPill'

type Item = {
  id: string
  area: string | null
  title: string
  detail: string | null
  status: string
  completedAt: Date | null
}

function DeliverableRow({ item }: { item: Item }) {
  const done = item.status === 'done'
  const building = item.status === 'building'

  return (
    <div
      className="list-row"
      style={done ? { opacity: 0.85 } : undefined}
    >
      <div style={{ minWidth: 0 }}>
        {item.area ? <span className="scope-area">{item.area}</span> : null}
        <div className="list-row-title">{item.title}</div>
        {item.detail ? <div className="list-row-sub">{item.detail}</div> : null}
      </div>
      <div className="list-row-meta">
        {building ? (
          <StatusPill label="Building now" tone="blue" />
        ) : done ? (
          <>
            <StatusPill label="Done" tone="green" />
            {item.completedAt ? (
              <span>
                <LocalTime value={item.completedAt} dateOnly />
              </span>
            ) : null}
          </>
        ) : (
          <StatusPill label="Up next" tone="mute" />
        )}
      </div>
    </div>
  )
}

export default function ScopeView({
  brief,
  items,
}: {
  brief: string
  items: Item[]
}) {
  const building = items.filter((i) => i.status === 'building')
  const planned = items.filter((i) => i.status === 'planned')
  const done = items.filter((i) => i.status === 'done')
  const total = items.length
  const hasBrief = Boolean(brief.trim())

  if (!hasBrief && total === 0) {
    return (
      <p className="empty">
        Deliverables appear here once Solvance sets the scope.
      </p>
    )
  }

  const donePct = total > 0 ? (done.length / total) * 100 : 0
  const buildingPct = total > 0 ? (building.length / total) * 100 : 0

  return (
    <div className="stack-sm" style={{ gap: 18 }}>
      {total > 0 ? (
        <div className="scope-summary">
          <div className="scope-summary-top">
            <div className="scope-counts">
              <span className="status green">{done.length} done</span>
              <span className="status blue">{building.length} building</span>
              <span className="status mute">{planned.length} up next</span>
            </div>
            <span className="count">
              {done.length} / {total}
            </span>
          </div>
          <div className="scope-bar" aria-hidden="true">
            {donePct > 0 ? (
              <div className="scope-bar-done" style={{ width: `${donePct}%` }} />
            ) : null}
            {buildingPct > 0 ? (
              <div className="scope-bar-building" style={{ width: `${buildingPct}%` }} />
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="scope-buckets">
        {building.length > 0 ? (
          <div className="scope-bucket">
            <div className="scope-bucket-head">
              <span className="section-kicker" style={{ color: 'var(--brand)' }}>
                Building now
              </span>
              <span className="count">{building.length}</span>
            </div>
            <div className="list list-lead">
              {building.map((item) => (
                <DeliverableRow key={item.id} item={item} />
              ))}
            </div>
          </div>
        ) : null}

        {planned.length > 0 ? (
          <div className="scope-bucket">
            <div className="scope-bucket-head">
              <span className="section-kicker">Up next</span>
              <span className="count">{planned.length}</span>
            </div>
            <div className="list">
              {planned.map((item) => (
                <DeliverableRow key={item.id} item={item} />
              ))}
            </div>
          </div>
        ) : null}

        {done.length > 0 ? (
          <div className="scope-bucket">
            <div className="scope-bucket-head">
              <span className="section-kicker" style={{ color: '#1f7a3a' }}>
                Shipped / done
              </span>
              <span className="count">{done.length}</span>
            </div>
            <div className="list">
              {done.map((item) => (
                <DeliverableRow key={item.id} item={item} />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {hasBrief ? (
        <details className="panel" style={{ padding: '14px 18px' }}>
          <summary
            style={{
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
              color: 'var(--mute)',
            }}
          >
            Engagement notes & boundaries
          </summary>
          <div style={{ paddingTop: 12 }}>
            <MarkdownBody content={brief} />
          </div>
        </details>
      ) : null}
    </div>
  )
}
