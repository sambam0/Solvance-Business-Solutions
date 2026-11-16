type Props = {
  label: string
  tone?: 'blue' | 'green' | 'mute' | 'default'
}

/** Quiet status mark — sentence case, no shouting uppercase pills. */
export default function StatusPill({ label, tone = 'default' }: Props) {
  const className =
    tone === 'blue'
      ? 'status blue'
      : tone === 'green'
        ? 'status green'
        : tone === 'mute'
          ? 'status mute'
          : 'status'
  return <span className={className}>{label}</span>
}
