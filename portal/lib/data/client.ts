import { and, asc, desc, eq, isNotNull, isNull } from 'drizzle-orm'
import type { Viewer } from '../auth/viewer'
import { db } from '../db'
import {
  actionItems,
  milestones,
  organizations,
  projects,
  scopeItems,
  tickets,
  updates,
} from '../db/schema'

function orgFilter(viewer: Viewer) {
  if (viewer.role === 'admin') return null
  return viewer.organizationId
}

export type ProjectSummary = {
  id: string
  name: string
  stage: string
  statusLine: string
  measure: string
  organizationName: string
}

export type ClientProjectView = {
  project: {
    id: string
    name: string
    measure: string
    stage: string
    statusLine: string
    scopeBrief: string
    previewUrl: string | null
    targetDate: string | null
    organizationId: string
    organizationName: string
  }
  milestones: Array<{
    id: string
    title: string
    status: string
    dueDate: string | null
    completedAt: Date | null
    position: number
  }>
  actionItems: Array<{
    id: string
    title: string
    detail: string | null
  }>
  scopeItems: Array<{
    id: string
    area: string | null
    title: string
    detail: string | null
    status: string
    completedAt: Date | null
    position: number
  }>
  updates: Array<{
    id: string
    title: string
    body: string
    publishedAt: Date
  }>
  tickets: Array<{
    id: string
    title: string
    type: string
    status: string
    lastMessageAt: Date
    lastMessageByRole: string
  }>
}

export async function listProjects(viewer: Viewer): Promise<ProjectSummary[]> {
  const orgId = orgFilter(viewer)
  const rows = await db
    .select({
      id: projects.id,
      name: projects.name,
      stage: projects.stage,
      statusLine: projects.statusLine,
      measure: projects.measure,
      organizationName: organizations.name,
      organizationId: projects.organizationId,
    })
    .from(projects)
    .innerJoin(organizations, eq(organizations.id, projects.organizationId))
    .where(
      and(
        isNull(projects.archivedAt),
        orgId ? eq(projects.organizationId, orgId) : undefined,
      ),
    )
    .orderBy(asc(projects.name))

  if (viewer.role === 'client' && !orgId) return []
  return rows.map(({ organizationId, ...rest }) => {
    void organizationId
    return rest
  })
}

export async function getProjectView(
  viewer: Viewer,
  projectId: string,
): Promise<ClientProjectView | null> {
  const orgId = orgFilter(viewer)
  if (viewer.role === 'client' && !orgId) return null

  const [project] = await db
    .select({
      id: projects.id,
      name: projects.name,
      measure: projects.measure,
      stage: projects.stage,
      statusLine: projects.statusLine,
      scopeBrief: projects.scopeBrief,
      previewUrl: projects.previewUrl,
      targetDate: projects.targetDate,
      organizationId: projects.organizationId,
      organizationName: organizations.name,
    })
    .from(projects)
    .innerJoin(organizations, eq(organizations.id, projects.organizationId))
    .where(
      and(
        eq(projects.id, projectId),
        isNull(projects.archivedAt),
        orgId ? eq(projects.organizationId, orgId) : undefined,
      ),
    )
    .limit(1)

  if (!project) return null

  const [milestoneRows, actionRows, scopeRows, updateRows, ticketRows] = await Promise.all([
    db
      .select({
        id: milestones.id,
        title: milestones.title,
        status: milestones.status,
        dueDate: milestones.dueDate,
        completedAt: milestones.completedAt,
        position: milestones.position,
      })
      .from(milestones)
      .where(eq(milestones.projectId, project.id))
      .orderBy(asc(milestones.position), asc(milestones.createdAt)),
    db
      .select({
        id: actionItems.id,
        title: actionItems.title,
        detail: actionItems.detail,
      })
      .from(actionItems)
      .where(and(eq(actionItems.projectId, project.id), eq(actionItems.done, false)))
      .orderBy(asc(actionItems.createdAt)),
    db
      .select({
        id: scopeItems.id,
        area: scopeItems.area,
        title: scopeItems.title,
        detail: scopeItems.detail,
        status: scopeItems.status,
        completedAt: scopeItems.completedAt,
        position: scopeItems.position,
      })
      .from(scopeItems)
      .where(eq(scopeItems.projectId, project.id))
      .orderBy(asc(scopeItems.position), asc(scopeItems.createdAt)),
    db
      .select({
        id: updates.id,
        title: updates.title,
        body: updates.body,
        publishedAt: updates.publishedAt,
      })
      .from(updates)
      .where(
        and(
          eq(updates.projectId, project.id),
          isNotNull(updates.publishedAt),
        ),
      )
      .orderBy(desc(updates.publishedAt)),
    db
      .select({
        id: tickets.id,
        title: tickets.title,
        type: tickets.type,
        status: tickets.status,
        lastMessageAt: tickets.lastMessageAt,
        lastMessageByRole: tickets.lastMessageByRole,
      })
      .from(tickets)
      .where(eq(tickets.projectId, project.id))
      .orderBy(desc(tickets.lastMessageAt)),
  ])

  return {
    project: {
      ...project,
      previewUrl: project.previewUrl,
      targetDate: project.targetDate,
    },
    milestones: milestoneRows,
    actionItems: actionRows,
    scopeItems: scopeRows,
    updates: updateRows
      .filter((u): u is typeof u & { publishedAt: Date } => !!u.publishedAt)
      .map((u) => ({
        id: u.id,
        title: u.title,
        body: u.body,
        publishedAt: u.publishedAt,
      })),
    tickets: ticketRows,
  }
}
