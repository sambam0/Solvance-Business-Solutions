'use client'

import { useRouter } from 'next/navigation'
import { type DragEvent, useRef, useState, useTransition } from 'react'
import { formatFileSize } from '@/lib/format'

type FileRow = {
  id: string
  fileName: string
  contentType: string
  sizeBytes: number
  uploadedById: string
  uploadedByRole: 'admin' | 'client'
  uploadedByName: string
}

export default function ProjectFiles({
  projectId,
  files,
  canDeleteAny,
  viewerId,
}: {
  projectId: string
  files: FileRow[]
  canDeleteAny: boolean
  viewerId: string
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [pending, startTransition] = useTransition()
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onUpload(fileList: FileList | null) {
    const file = fileList?.[0]
    if (!file) return
    setError(null)
    setUploading(true)
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch(`/api/projects/${projectId}/files`, {
        method: 'POST',
        body,
        credentials: 'include',
      })
      const data = (await res.json().catch(() => null)) as { error?: string } | null
      if (!res.ok) {
        setError(data?.error || 'Upload failed')
        return
      }
      startTransition(() => router.refresh())
    } catch {
      setError('Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function handleDragEnter(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    dragDepth.current += 1
    setDragging(true)
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    if (uploading || pending) return
    void onUpload(e.dataTransfer.files)
  }

  async function onDelete(fileId: string) {
    setError(null)
    const res = await fetch(`/api/projects/${projectId}/files/${fileId}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    const data = (await res.json().catch(() => null)) as { error?: string } | null
    if (!res.ok) {
      setError(data?.error || 'Could not remove file')
      return
    }
    startTransition(() => router.refresh())
  }

  return (
    <div className="stack-sm">
      <div className="section-head">
        <h2 className="emphasis">Documents</h2>
        {files.length > 0 ? <span className="count">{files.length}</span> : null}
      </div>

      <div
        role="button"
        tabIndex={0}
        className="dropzone"
        data-dragging={dragging ? 'true' : 'false'}
        onClick={() => !uploading && !pending && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !uploading && !pending) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <span className="dropzone-hint">
          {uploading
            ? 'Uploading document…'
            : dragging
              ? 'Drop file to share with Solvance'
              : 'Drop a file or click to upload · Max 20 MB'}
        </span>
        <span className="btn ghost compact" style={{ pointerEvents: 'none' }}>
          {uploading ? 'Uploading…' : 'Choose'}
        </span>
        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={(e) => void onUpload(e.target.files)}
        />
      </div>

      {error ? <p className="field-error">{error}</p> : null}

      {files.length > 0 ? (
        <div className="list">
          {files.map((file) => {
            const canDelete = canDeleteAny || file.uploadedById === viewerId
            return (
              <div key={file.id} className="list-row" style={{ alignItems: 'center' }}>
                <div style={{ minWidth: 0 }}>
                  <div className="list-row-title">{file.fileName}</div>
                  <div className="list-row-sub">
                    {formatFileSize(file.sizeBytes)} ·{' '}
                    {file.uploadedByRole === 'admin' ? 'Solvance' : file.uploadedByName}
                  </div>
                </div>
                <div className="list-row-meta">
                  <a
                    className="link-quiet"
                    href={`/api/projects/${projectId}/files/${file.id}`}
                  >
                    Download
                  </a>
                  {canDelete ? (
                    <button
                      type="button"
                      className="btn text"
                      style={{ minHeight: 28, padding: '4px 8px' }}
                      onClick={() => void onDelete(file.id)}
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
