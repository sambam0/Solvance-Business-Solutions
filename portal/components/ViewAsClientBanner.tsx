import Link from 'next/link'

export default function ViewAsClientBanner({
  organizationName,
  projectId,
}: {
  organizationName: string
  projectId?: string
}) {
  return (
    <div className="banner">
      <div className="wrap-narrow row" style={{ justifyContent: 'space-between' }}>
        <span>
          Client view of {organizationName}. Drafts and internal notes are hidden.
        </span>
        {projectId ? (
          <Link href={`/admin/projects/${projectId}`}>Back to editor</Link>
        ) : (
          <Link href="/admin">Back to admin</Link>
        )}
      </div>
    </div>
  )
}
