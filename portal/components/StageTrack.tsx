import { STAGE_LABELS, STAGE_ORDER, type Stage } from '../lib/labels'

type Props = {
  stage: Stage | string
}

export default function StageTrack({ stage }: Props) {
  const currentIndex = STAGE_ORDER.indexOf(stage as Stage)
  const safeIndex = currentIndex < 0 ? 0 : currentIndex
  const isLiveish = stage === 'live' || stage === 'support'
  const currentLabel = STAGE_LABELS[STAGE_ORDER[safeIndex]]
  const progress = ((safeIndex + 1) / STAGE_ORDER.length) * 100

  return (
    <div
      className="stage"
      aria-label={`Stage ${safeIndex + 1} of ${STAGE_ORDER.length}: ${currentLabel}`}
    >
      <div className="stage-top">
        <span className={`stage-current${isLiveish ? ' live' : ''}`}>{currentLabel}</span>
        <span className="stage-frac">
          {safeIndex + 1} / {STAGE_ORDER.length}
        </span>
      </div>
      <div className="stage-bar" aria-hidden="true">
        <div
          className={`stage-bar-fill${isLiveish ? ' live' : ''}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="stage-labels" aria-hidden="true">
        {STAGE_ORDER.map((item, index) => (
          <span
            key={item}
            data-done={index < safeIndex ? 'true' : 'false'}
            data-current={index === safeIndex ? 'true' : 'false'}
            data-live={index === safeIndex && isLiveish ? 'true' : 'false'}
          >
            {STAGE_LABELS[item]}
          </span>
        ))}
      </div>
    </div>
  )
}
