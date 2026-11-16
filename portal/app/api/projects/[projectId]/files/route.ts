import { NextResponse } from 'next/server'
import { getViewer } from '@/lib/auth/viewer'
import { listProjectFiles, uploadProjectFile } from '@/lib/data/files'

export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const viewer = await getViewer()
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { projectId } = await params
  const files = await listProjectFiles(viewer, projectId)
  if (!files) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json({ files })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const viewer = await getViewer()
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { projectId } = await params
  const form = await request.formData()
  const file = form.get('file')

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Choose a file' }, { status: 400 })
  }

  const bytes = Buffer.from(await file.arrayBuffer())
  const result = await uploadProjectFile(viewer, projectId, {
    name: file.name,
    type: file.type || 'application/octet-stream',
    bytes,
  })

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 400 })
  }

  return NextResponse.json({ ok: true, id: result.id })
}
