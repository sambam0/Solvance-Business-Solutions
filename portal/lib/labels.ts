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

export const TICKET_TYPE_LABELS_CLIENT = {
  question: 'Question',
  request: 'Change request',
  bug: 'Something is broken',
} as const

export const TICKET_STATUS_LABELS_CLIENT = {
  open: 'Received',
  in_progress: 'In progress',
  waiting_on_client: 'Needs your reply',
  done: 'Resolved',
} as const

export const TICKET_STATUS_LABELS_ADMIN = {
  open: 'Open',
  in_progress: 'In progress',
  waiting_on_client: 'Waiting on client',
  done: 'Done',
} as const

export function safeReturnPath(next?: string | null) {
  if (!next) return '/'
  if (!next.startsWith('/')) return '/'
  if (next.startsWith('//')) return '/'
  if (next.includes('://')) return '/'
  return next
}
