import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireViewer } from '@/lib/auth/viewer'
import { getProjectView } from '@/lib/data/client'
import NewTicketForm from './NewTicketForm'

export default async function NewTicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>
  searchParams: Promise<{ summary?: string | string[] }>
}) {
  const { projectId } = await params
  const { summary } = await searchParams
  const viewer = await requireViewer()
  const view = await getProjectView(viewer, projectId)
  if (!view) notFound()

  const defaultTitle = (Array.isArray(summary) ? summary[0] : summary)?.slice(0, 120) ?? ''
  const isAdmin = viewer.role === 'admin'

  return (
    <div className="stack" style={{ maxWidth: 640 }}>
      <div>
        <Link href={`/p/${projectId}`} className="muted" style={{ fontSize: 14 }}>
          Back to {view.project.name}
        </Link>
      </div>
      <h1>What do you need?</h1>
      {isAdmin ? (
        <p className="internal-note">
          You are viewing this as a client. The form is disabled.
        </p>
      ) : null}
      <NewTicketForm
        projectId={projectId}
        defaultTitle={defaultTitle}
        readOnly={isAdmin}
      />
    </div>
  )
}
