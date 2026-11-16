export const STAGE_ORDER = [
  'discovery',
  'design',
  'build',
  'review',
  'live',
  'support',
] as const

export type Stage = (typeof STAGE_ORDER)[number]

export const STAGE_LABELS: Record<Stage, string> = {
  discovery: 'Discovery',
  design: 'Design',
  build: 'Build',
  review: 'Review',
  live: 'Live',
  support: 'Support',
}

export const MEASURE_LABELS = {
  website: 'Website',
  software: 'Custom software',
  ai: 'AI system',
  training: 'Training',
} as const

export const SCOPE_STATUS_LABELS = {
  planned: 'Planned',
  building: 'Building',
  done: 'Done',
} as const

export type ScopeStatus = keyof typeof SCOPE_STATUS_LABELS

/** Shared type names — same words on both sides. */
export const TICKET_TYPE_LABELS = {
  question: 'Question',
  request: 'Change request',
  bug: 'Bug',
} as const

/** Shared status vocabulary. Audience nuance only on waiting_on_client. */
export const TICKET_STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In progress',
  waiting_on_client: 'Waiting on client',
  done: 'Resolved',
} as const

export const TICKET_STATUS_LABELS_CLIENT = {
  ...TICKET_STATUS_LABELS,
  waiting_on_client: 'Needs your reply',
} as const

export const TICKET_STATUS_LABELS_ADMIN = TICKET_STATUS_LABELS

/** @deprecated use TICKET_TYPE_LABELS */
export const TICKET_TYPE_LABELS_CLIENT = TICKET_TYPE_LABELS

export function safeReturnPath(next?: string | null) {
  if (!next) return '/'
  if (!next.startsWith('/')) return '/'
  if (next.startsWith('//')) return '/'
  if (next.includes('://')) return '/'
  return next
}
