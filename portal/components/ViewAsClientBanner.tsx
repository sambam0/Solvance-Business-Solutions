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
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="ink-2">
          Client view of <strong>{organizationName}</strong>. Drafts and internal notes stay hidden.
        </span>
        {projectId ? (
          <Link className="link-quiet" href={`/admin/projects/${projectId}`}>
            Back to editor
          </Link>
        ) : (
          <Link className="link-quiet" href="/admin">
            Back to admin
          </Link>
        )}
      </div>
    </div>
  )
}
