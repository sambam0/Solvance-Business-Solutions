import { and, desc, eq, isNull } from 'drizzle-orm'
import type { Viewer } from '../auth/viewer'
import { db } from '../db'
import { projectFiles, projects } from '../db/schema'
import {
  deleteStoredFile,
  isAllowedContentType,
  MAX_FILE_BYTES,
  readStoredFile,
  sanitizeFileName,
  storeProjectFile,
} from '../storage/files'

async function accessibleProject(viewer: Viewer, projectId: string) {
  const [project] = await db
    .select({
      id: projects.id,
      organizationId: projects.organizationId,
      name: projects.name,
    })
    .from(projects)
    .where(and(eq(projects.id, projectId), isNull(projects.archivedAt)))
    .limit(1)

  if (!project) return null
  if (viewer.role === 'admin') return project
  if (viewer.organizationId && viewer.organizationId === project.organizationId) {
    return project
  }
  return null
}

export type ProjectFileRow = {
  id: string
  fileName: string
  contentType: string
  sizeBytes: number
  createdAt: Date
  uploadedById: string
  uploadedByRole: 'admin' | 'client'
  uploadedByName: string
}

export async function listProjectFiles(
  viewer: Viewer,
  projectId: string,
): Promise<ProjectFileRow[] | null> {
  const project = await accessibleProject(viewer, projectId)
  if (!project) return null

  const { user } = await import('../db/auth-schema')

  const rows = await db
    .select({
      id: projectFiles.id,
      fileName: projectFiles.fileName,
      contentType: projectFiles.contentType,
      sizeBytes: projectFiles.sizeBytes,
      createdAt: projectFiles.createdAt,
      uploadedById: projectFiles.uploadedBy,
      uploadedByRole: user.role,
      uploadedByName: user.name,
    })
    .from(projectFiles)
    .innerJoin(user, eq(user.id, projectFiles.uploadedBy))
    .where(eq(projectFiles.projectId, projectId))
    .orderBy(desc(projectFiles.createdAt))

  return rows.map((row) => ({
    ...row,
    uploadedByRole: (row.uploadedByRole === 'admin' ? 'admin' : 'client') as
      | 'admin'
      | 'client',
  }))
}

export async function uploadProjectFile(
  viewer: Viewer,
  projectId: string,
  file: { name: string; type: string; bytes: Buffer },
): Promise<{ id: string } | { error: string }> {
  const project = await accessibleProject(viewer, projectId)
  if (!project) return { error: 'Project not found' }

  if (file.bytes.byteLength === 0) return { error: 'File is empty' }
  if (file.bytes.byteLength > MAX_FILE_BYTES) {
    return { error: 'File is larger than 20 MB' }
  }

  const contentType = file.type || 'application/octet-stream'
  if (!isAllowedContentType(contentType)) {
    return { error: 'That file type is not allowed' }
  }

  const fileName = sanitizeFileName(file.name)
  const stored = await storeProjectFile({
    projectId,
    fileName,
    contentType,
    bytes: file.bytes,
  })

  const [row] = await db
    .insert(projectFiles)
    .values({
      projectId,
      uploadedBy: viewer.id,
      fileName,
      contentType,
      sizeBytes: file.bytes.byteLength,
      storageDriver: stored.storageDriver,
      storageKey: stored.storageKey,
    })
    .returning({ id: projectFiles.id })

  return { id: row.id }
}

export async function getProjectFileForDownload(
  viewer: Viewer,
  projectId: string,
  fileId: string,
) {
  const project = await accessibleProject(viewer, projectId)
  if (!project) return null

  const [row] = await db
    .select()
    .from(projectFiles)
    .where(and(eq(projectFiles.id, fileId), eq(projectFiles.projectId, projectId)))
    .limit(1)

  if (!row) return null

  const bytes = await readStoredFile({
    storageDriver: row.storageDriver as 'blob' | 'local',
    storageKey: row.storageKey,
  })

  return {
    fileName: row.fileName,
    contentType: row.contentType,
    bytes,
  }
}

export async function deleteProjectFile(
  viewer: Viewer,
  projectId: string,
  fileId: string,
): Promise<{ ok: true } | { error: string }> {
  const project = await accessibleProject(viewer, projectId)
  if (!project) return { error: 'Project not found' }

  const [row] = await db
    .select()
    .from(projectFiles)
    .where(and(eq(projectFiles.id, fileId), eq(projectFiles.projectId, projectId)))
    .limit(1)

  if (!row) return { error: 'File not found' }

  // Clients can only delete their own uploads; admin can delete any.
  if (viewer.role !== 'admin' && row.uploadedBy !== viewer.id) {
    return { error: 'You can only remove files you uploaded' }
  }

  await deleteStoredFile({
    storageDriver: row.storageDriver as 'blob' | 'local',
    storageKey: row.storageKey,
  })
  await db.delete(projectFiles).where(eq(projectFiles.id, fileId))
  return { ok: true }
}
