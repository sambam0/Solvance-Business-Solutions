'use client'

import RouteError from '@/components/RouteError'

export default function Error(props: { error: unknown; retry: () => void }) {
  return <RouteError {...props} />
}
