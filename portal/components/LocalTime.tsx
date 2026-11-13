'use client'

import { useSyncExternalStore } from 'react'

type Props = {
  value: string | Date
  className?: string
  dateOnly?: boolean
}

function parseDate(value: string | Date) {
  if (value instanceof Date) return value
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00.000Z`)
  }
  return new Date(value)
}

function formatUtc(date: Date, dateOnly?: boolean) {
  return dateOnly
    ? date.toISOString().slice(0, 10)
    : `${date.toISOString().replace('T', ' ').slice(0, 16)} UTC`
}

function formatLocal(date: Date, dateOnly?: boolean) {
  return dateOnly
    ? date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: /^\d/.test(date.toISOString()) ? undefined : undefined,
      })
    : date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
}

export default function LocalTime({ value, className, dateOnly }: Props) {
  const date = parseDate(value)
  const label = useSyncExternalStore(
    () => () => undefined,
    () => formatLocal(date, dateOnly),
    () => formatUtc(date, dateOnly),
  )

  return (
    <time className={className} dateTime={date.toISOString()}>
      {label}
    </time>
  )
}
