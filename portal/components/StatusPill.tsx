type Props = {
  label: string
  tone?: 'blue' | 'green' | 'mute' | 'default'
}

export default function StatusPill({ label, tone = 'default' }: Props) {
  const className =
    tone === 'blue'
      ? 'pill blue'
      : tone === 'green'
        ? 'pill green'
        : tone === 'mute'
          ? 'pill mute'
          : 'pill'
  return <span className={className}>{label}</span>
}
