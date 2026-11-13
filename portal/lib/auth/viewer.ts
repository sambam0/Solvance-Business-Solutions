import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { auth, type SessionUser } from './index'

export type Viewer = SessionUser

function toViewer(user: {
  id: string
  email: string
  name: string
  role?: string | null
  organizationId?: string | null
}): Viewer {
  const role = user.role === 'admin' ? 'admin' : 'client'
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role,
    organizationId: user.organizationId ?? null,
  }
}

export async function getViewer(): Promise<Viewer | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session?.user) return null
  return toViewer(session.user as Parameters<typeof toViewer>[0])
}

export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer()
  if (!viewer) redirect('/login')
  return viewer
}

export async function requireAdmin(): Promise<Viewer> {
  const viewer = await requireViewer()
  if (viewer.role !== 'admin') notFound()
  return viewer
}
