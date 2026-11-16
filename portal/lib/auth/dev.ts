import { env } from '../env'

/** True only for local development. Never true in production builds. */
export function isDevLoginEnabled() {
  if (process.env.NODE_ENV === 'production') return false
  try {
    const host = new URL(env.BETTER_AUTH_URL).hostname
    return host === 'localhost' || host === '127.0.0.1'
  } catch {
    return false
  }
}

export const DEV_LOGIN_OPTIONS = [
  {
    id: 'admin',
    label: 'Continue as Sam (admin)',
    emailKey: 'admin' as const,
  },
  {
    id: 'harbor',
    label: 'Continue as Harbor Dental',
    email: 'alex.harbor@example.com',
  },
  {
    id: 'northside',
    label: 'Continue as Northside Movers',
    email: 'jordan.northside@example.com',
  },
] as const

export function resolveDevLoginEmail(optionId: string): string | null {
  if (optionId === 'admin') return env.ADMIN_EMAIL
  const match = DEV_LOGIN_OPTIONS.find((o) => o.id === optionId && 'email' in o)
  return match && 'email' in match ? match.email : null
}
