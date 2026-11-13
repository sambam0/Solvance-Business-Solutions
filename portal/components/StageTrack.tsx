import { STAGE_LABELS, STAGE_ORDER, type Stage } from '../lib/labels'

type Props = {
  stage: Stage | string
}

export default function StageTrack({ stage }: Props) {
  const currentIndex = STAGE_ORDER.indexOf(stage as Stage)
  const safeIndex = currentIndex < 0 ? 0 : currentIndex
  const isLiveish = stage === 'live' || stage === 'support'

  return (
    <>
      <div className="stage-track desktop-only" aria-label="Project stage">
        {STAGE_ORDER.map((item, index) => {
          const done = index < safeIndex
          const current = index === safeIndex
          return (
            <div
              key={item}
              className={`stage-item${done ? ' done' : ''}${current ? ' current' : ''}${current && isLiveish ? ' live' : ''}`}
            >
              <span className="stage-dot" />
              <span className="stage-label mono">{STAGE_LABELS[item]}</span>
            </div>
          )
        })}
      </div>
      <div className="stage-compact mobile-only">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="mono muted">
            Stage {safeIndex + 1} of {STAGE_ORDER.length}: {STAGE_LABELS[STAGE_ORDER[safeIndex]]}
          </span>
        </div>
        <div className="stage-bar">
          <div
            className="stage-bar-fill"
            style={{ width: `${((safeIndex + 1) / STAGE_ORDER.length) * 100}%` }}
          />
        </div>
      </div>
      <style>{`
        .stage-track {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 8px;
        }
        .stage-item {
          display: grid;
          gap: 8px;
          justify-items: start;
          color: var(--mute-2);
        }
        .stage-item.done { color: var(--ink); }
        .stage-item.current { color: var(--brand); }
        .stage-item.current.live { color: var(--brand-2); }
        .stage-dot {
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: currentColor;
        }
        .stage-label { font-size: 11px; text-transform: uppercase; }
        .stage-bar {
          margin-top: 8px;
          height: 4px;
          border-radius: 999px;
          background: var(--bg-3);
          overflow: hidden;
        }
        .stage-bar-fill {
          height: 100%;
          background: var(--brand);
        }
        .mobile-only { display: none; }
        @media (max-width: 800px) {
          .desktop-only { display: none; }
          .mobile-only { display: block; }
        }
      `}</style>
    </>
  )
}
