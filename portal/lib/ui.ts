import {
  MEASURE_LABELS,
  SCOPE_STATUS_LABELS,
  STAGE_LABELS,
  TICKET_STATUS_LABELS_ADMIN,
  TICKET_STATUS_LABELS_CLIENT,
  TICKET_TYPE_LABELS,
} from './labels'

type Tone = 'blue' | 'green' | 'mute' | 'default'

function pick<T extends Record<string, string>>(map: T, key: string): string {
  return (map as Record<string, string>)[key] ?? key
}

export const stageLabel = (stage: string) => pick(STAGE_LABELS, stage)
export const measureLabel = (measure: string) => pick(MEASURE_LABELS, measure)
export const ticketTypeLabel = (type: string) => pick(TICKET_TYPE_LABELS, type)
export const ticketStatusLabelClient = (status: string) =>
  pick(TICKET_STATUS_LABELS_CLIENT, status)
export const ticketStatusLabelAdmin = (status: string) =>
  pick(TICKET_STATUS_LABELS_ADMIN, status)
export const scopeStatusLabel = (status: string) => pick(SCOPE_STATUS_LABELS, status)

/** done = green, waiting on the client = blue, everything else default. */
export function ticketTone(status: string): Tone {
  if (status === 'done') return 'green'
  if (status === 'waiting_on_client') return 'blue'
  return 'default'
}

export function scopeTone(status: string): Tone {
  if (status === 'done') return 'green'
  if (status === 'building') return 'blue'
  return 'mute'
}

/** Compact age such as "12m", "5h", "3d". */
export function ageLabel(from: Date): string {
  const minutes = Math.max(0, Math.floor((Date.now() - from.getTime()) / 60_000))
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}

/** Plain-words last move for ticket rows. */
export function lastMoveLabel(
  role: 'admin' | 'client' | string,
  audience: 'admin' | 'client',
  at: Date,
): string {
  const age = ageLabel(at)
  if (audience === 'admin') {
    return role === 'client' ? `Client wrote · ${age}` : `You wrote · ${age}`
  }
  return role === 'admin' ? `Solvance wrote · ${age}` : `You wrote · ${age}`
}
