export function SkeletonBlock({
  height = 18,
  width = '100%',
}: {
  height?: number
  width?: number | string
}) {
  return <div className="skeleton" style={{ height, width }} aria-hidden="true" />
}

export function PageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="stack" aria-busy="true" aria-label="Loading">
      <SkeletonBlock height={40} width="45%" />
      <SkeletonBlock height={14} width="30%" />
      <div className="stack-sm">
        {Array.from({ length: cards }, (_, i) => (
          <SkeletonBlock key={i} height={96} />
        ))}
      </div>
    </div>
  )
}
