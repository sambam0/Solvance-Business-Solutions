import AdminShell from '@/components/AdminShell'
import { requireAdmin } from '@/lib/auth/viewer'

export const instant = false

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAdmin()
  return <AdminShell>{children}</AdminShell>
}
