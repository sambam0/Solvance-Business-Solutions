import ClientShell from '@/components/ClientShell'
import { requireViewer } from '@/lib/auth/viewer'
import { listProjects } from '@/lib/data/client'

export const instant = false

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Admins are allowed through so they can view the portal as a client.
  const viewer = await requireViewer()

  let organizationName = ''
  if (viewer.role === 'client') {
    const projects = await listProjects(viewer)
    organizationName = projects[0]?.organizationName ?? ''
  }

  return (
    <ClientShell viewer={viewer} organizationName={organizationName}>
      {children}
    </ClientShell>
  )
}
