import { and, asc, count, desc, eq, inArray, isNotNull, isNull, max, ne } from 'drizzle-orm'
import { headers } from 'next/headers'
import { auth } from '../auth'
import type { Viewer } from '../auth/viewer'
import { db } from '../db'
import { user } from '../db/auth-schema'
import {
  actionItems,
  milestones,
  organizations,
  projects,
  scopeItems,
  tickets,
  updates,
} from '../db/schema'
import { sendEmail } from '../email/send'
import { updatePublishedEmail } from '../email/templates'

type Measure = typeof projects.$inferSelect.measure
type Stage = typeof projects.$inferSelect.stage
type MilestoneStatus = typeof milestones.$inferSelect.status

const QUIET_THRESHOLD_DAYS = 7
const DAY_MS = 24 * 60 * 60 * 1000

function assertAdmin(viewer: Viewer): void {
  if (viewer.role !== 'admin') {
    throw new Error('Not allowed')
  }
}

function emptyToNull(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

async function sendMagicLink(
  email: string,
  metadata?: { kind: string; organizationName?: string; projectName?: string },
): Promise<void> {
  await auth.api.signInMagicLink({
    body: { email, callbackURL: '/', metadata } as { email: string; callbackURL: string },
    headers: await headers(),
  })
}

/* -------------------------------------------------------------------------- */
/* Inbox                                                                      */
/* -------------------------------------------------------------------------- */

export type InboxItem = {
  id: string
  title: string
  type: string
  status: string
  lastMessageAt: Date
  lastMessageByRole: string
  organizationName: string
  projectName: string
  projectId: string
}

export async function listInbox(
  viewer: Viewer,
): Promise<{ needsReply: InboxItem[]; otherOpen: InboxItem[] }> {
  assertAdmin(viewer)

  const rows = await db
    .select({
      id: tickets.id,
      title: tickets.title,
      type: tickets.type,
      status: tickets.status,
      lastMessageAt: tickets.lastMessageAt,
      lastMessageByRole: tickets.lastMessageByRole,
      organizationName: organizations.name,
      projectName: projects.name,
      projectId: projects.id,
    })
    .from(tickets)
    .innerJoin(projects, eq(projects.id, tickets.projectId))
    .innerJoin(organizations, eq(organizations.id, projects.organizationId))
    .where(and(ne(tickets.status, 'done'), isNull(projects.archivedAt)))
    .orderBy(asc(tickets.lastMessageAt))

  const needsReply: InboxItem[] = []
  const otherOpen: InboxItem[] = []

  for (const row of rows) {
    if (row.lastMessageByRole === 'client') {
      needsReply.push(row)
    } else {
      otherOpen.push(row)
    }
  }

  return { needsReply, otherOpen }
}

/* -------------------------------------------------------------------------- */
/* Projects overview                                                          */
/* -------------------------------------------------------------------------- */

export type ProjectOverview = {
  id: string
  name: string
  stage: Stage
  statusLine: string
  organizationName: string
  organizationId: string
  nextMilestone: string | null
  lastPublishedAt: Date | null
  quietDays: number | null
  scopeDone: number
  scopeBuilding: number
  scopeTotal: number
}

export async function listProjectsOverview(viewer: Viewer): Promise<ProjectOverview[]> {
  assertAdmin(viewer)

  const projectRows = await db
    .select({
      id: projects.id,
      name: projects.name,
      stage: projects.stage,
      statusLine: projects.statusLine,
      organizationName: organizations.name,
      organizationId: organizations.id,
    })
    .from(projects)
    .innerJoin(organizations, eq(organizations.id, projects.organizationId))
    .where(isNull(projects.archivedAt))
    .orderBy(asc(organizations.name), asc(projects.name))

  if (projectRows.length === 0) return []

  const projectIds = projectRows.map((p) => p.id)

  const milestoneRows = await db
    .select({
      projectId: milestones.projectId,
      title: milestones.title,
      status: milestones.status,
      position: milestones.position,
    })
    .from(milestones)
    .where(
      and(
        inArray(milestones.projectId, projectIds),
        inArray(milestones.status, ['upcoming', 'in_progress']),
      ),
    )
    .orderBy(asc(milestones.position), asc(milestones.createdAt))

  const nextByProject = new Map<string, string>()
  for (const m of milestoneRows) {
    if (!nextByProject.has(m.projectId)) nextByProject.set(m.projectId, m.title)
  }

  const publishedRows = await db
    .select({
      projectId: updates.projectId,
      lastPublishedAt: max(updates.publishedAt),
    })
    .from(updates)
    .where(inArray(updates.projectId, projectIds))
    .groupBy(updates.projectId)

  const publishedByProject = new Map<string, Date | null>()
  for (const row of publishedRows) {
    publishedByProject.set(row.projectId, row.lastPublishedAt ?? null)
  }

  const scopeRows = await db
    .select({
      projectId: scopeItems.projectId,
      status: scopeItems.status,
    })
    .from(scopeItems)
    .where(inArray(scopeItems.projectId, projectIds))

  const scopeStats = new Map<string, { done: number; building: number; total: number }>()
  for (const s of scopeRows) {
    const cur = scopeStats.get(s.projectId) ?? { done: 0, building: 0, total: 0 }
    cur.total += 1
    if (s.status === 'done') cur.done += 1
    if (s.status === 'building') cur.building += 1
    scopeStats.set(s.projectId, cur)
  }

  const now = Date.now()

  return projectRows.map((p) => {
    const lastPublishedAt = publishedByProject.get(p.id) ?? null
    let quietDays: number | null = null
    if (lastPublishedAt && p.stage !== 'live' && p.stage !== 'support') {
      const days = Math.floor((now - lastPublishedAt.getTime()) / DAY_MS)
      if (days >= QUIET_THRESHOLD_DAYS) quietDays = days
    }
    const sc = scopeStats.get(p.id) ?? { done: 0, building: 0, total: 0 }
    return {
      ...p,
      nextMilestone: nextByProject.get(p.id) ?? null,
      lastPublishedAt,
      quietDays,
      scopeDone: sc.done,
      scopeBuilding: sc.building,
      scopeTotal: sc.total,
    }
  })
}

/* -------------------------------------------------------------------------- */
/* Organizations                                                              */
/* -------------------------------------------------------------------------- */

export type OrganizationListItem = {
  id: string
  name: string
  createdAt: Date
  projectCount: number
  userCount: number
  primaryContactName: string | null
  primaryContactEmail: string | null
  openTicketCount: number
  waitingOnClientCount: number
  lastActivityAt: Date | null
  hasNotes: boolean
}

export async function listOrganizations(viewer: Viewer): Promise<OrganizationListItem[]> {
  assertAdmin(viewer)

  const orgRows = await db.select().from(organizations).orderBy(asc(organizations.name))

  const projectRows = await db
    .select({
      id: projects.id,
      organizationId: projects.organizationId,
    })
    .from(projects)
    .where(isNull(projects.archivedAt))

  const projectsByOrg = new Map<string, string[]>()
  for (const p of projectRows) {
    const list = projectsByOrg.get(p.organizationId) ?? []
    list.push(p.id)
    projectsByOrg.set(p.organizationId, list)
  }

  const clientUsers = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      organizationId: user.organizationId,
    })
    .from(user)
    .where(eq(user.role, 'client'))
    .orderBy(asc(user.name))

  const usersByOrg = new Map<string, typeof clientUsers>()
  for (const u of clientUsers) {
    if (!u.organizationId) continue
    const list = usersByOrg.get(u.organizationId) ?? []
    list.push(u)
    usersByOrg.set(u.organizationId, list)
  }

  const openTickets = await db
    .select({
      projectId: tickets.projectId,
      status: tickets.status,
      lastMessageAt: tickets.lastMessageAt,
      lastMessageByRole: tickets.lastMessageByRole,
    })
    .from(tickets)
    .innerJoin(projects, eq(projects.id, tickets.projectId))
    .where(and(ne(tickets.status, 'done'), isNull(projects.archivedAt)))

  const openActionItems = await db
    .select({ projectId: actionItems.projectId })
    .from(actionItems)
    .innerJoin(projects, eq(projects.id, actionItems.projectId))
    .where(and(eq(actionItems.done, false), isNull(projects.archivedAt)))

  const published = await db
    .select({
      projectId: updates.projectId,
      publishedAt: updates.publishedAt,
    })
    .from(updates)
    .where(isNotNull(updates.publishedAt))

  const projectOrg = new Map(projectRows.map((p) => [p.id, p.organizationId]))

  return orgRows.map((org) => {
    const projectIds = projectsByOrg.get(org.id) ?? []
    const people = usersByOrg.get(org.id) ?? []
    const primary = people[0] ?? null

    let openTicketCount = 0
    let waitingOnClientCount = 0
    let lastActivityAt: Date | null = null

    for (const t of openTickets) {
      if (projectOrg.get(t.projectId) !== org.id) continue
      openTicketCount += 1
      if (t.status === 'waiting_on_client') waitingOnClientCount += 1
      if (!lastActivityAt || t.lastMessageAt > lastActivityAt) {
        lastActivityAt = t.lastMessageAt
      }
    }

    for (const a of openActionItems) {
      if (projectOrg.get(a.projectId) !== org.id) continue
      waitingOnClientCount += 1
    }

    for (const u of published) {
      if (!u.publishedAt || projectOrg.get(u.projectId) !== org.id) continue
      if (!lastActivityAt || u.publishedAt > lastActivityAt) {
        lastActivityAt = u.publishedAt
      }
    }

    return {
      id: org.id,
      name: org.name,
      createdAt: org.createdAt,
      projectCount: projectIds.length,
      userCount: people.length,
      primaryContactName: primary?.name ?? null,
      primaryContactEmail: primary?.email ?? null,
      openTicketCount,
      waitingOnClientCount,
      lastActivityAt,
      hasNotes: Boolean(org.notes?.trim()),
    }
  })
}

export type OrgActivityItem = {
  id: string
  kind: 'ticket' | 'update' | 'file'
  title: string
  at: Date
  href: string
  meta: string
}

export async function getOrganization(viewer: Viewer, orgId: string) {
  assertAdmin(viewer)

  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, orgId))
    .limit(1)

  if (!org) return null

  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.organizationId, orgId))
    .orderBy(asc(user.name))

  const orgProjects = await db
    .select({
      id: projects.id,
      name: projects.name,
      stage: projects.stage,
      measure: projects.measure,
      statusLine: projects.statusLine,
    })
    .from(projects)
    .where(and(eq(projects.organizationId, orgId), isNull(projects.archivedAt)))
    .orderBy(asc(projects.name))

  const projectIds = orgProjects.map((p) => p.id)

  let openTicketCount = 0
  let needsYouCount = 0
  const activity: OrgActivityItem[] = []

  if (projectIds.length > 0) {
    const ticketRows = await db
      .select({
        id: tickets.id,
        projectId: tickets.projectId,
        title: tickets.title,
        status: tickets.status,
        lastMessageAt: tickets.lastMessageAt,
        lastMessageByRole: tickets.lastMessageByRole,
      })
      .from(tickets)
      .where(inArray(tickets.projectId, projectIds))
      .orderBy(desc(tickets.lastMessageAt))
      .limit(12)

    for (const t of ticketRows) {
      if (t.status !== 'done') {
        openTicketCount += 1
        if (t.lastMessageByRole === 'client') needsYouCount += 1
      }
      activity.push({
        id: `ticket-${t.id}`,
        kind: 'ticket',
        title: t.title,
        at: t.lastMessageAt,
        href: `/admin/tickets/${t.id}`,
        meta: t.lastMessageByRole === 'client' ? 'Client wrote' : 'You wrote',
      })
    }

    const updateRows = await db
      .select({
        id: updates.id,
        projectId: updates.projectId,
        title: updates.title,
        publishedAt: updates.publishedAt,
      })
      .from(updates)
      .where(
        and(inArray(updates.projectId, projectIds), isNotNull(updates.publishedAt)),
      )
      .orderBy(desc(updates.publishedAt))
      .limit(8)

    for (const u of updateRows) {
      if (!u.publishedAt) continue
      activity.push({
        id: `update-${u.id}`,
        kind: 'update',
        title: u.title,
        at: u.publishedAt,
        href: `/admin/projects/${u.projectId}`,
        meta: 'Update published',
      })
    }
  }

  activity.sort((a, b) => b.at.getTime() - a.at.getTime())

  return {
    org,
    users,
    projects: orgProjects,
    openTicketCount,
    needsYouCount,
    activity: activity.slice(0, 12),
  }
}

export async function updateOrganizationNotes(
  viewer: Viewer,
  input: { organizationId: string; notes: string },
): Promise<void> {
  assertAdmin(viewer)
  await db
    .update(organizations)
    .set({
      notes: input.notes.trim(),
      notesUpdatedAt: new Date(),
    })
    .where(eq(organizations.id, input.organizationId))
}

export async function createOrganization(
  viewer: Viewer,
  input: { name: string },
): Promise<{ id: string }> {
  assertAdmin(viewer)

  const [row] = await db
    .insert(organizations)
    .values({ name: input.name.trim() })
    .returning({ id: organizations.id })

  return { id: row.id }
}

export async function getOrganizationUsers(
  viewer: Viewer,
  organizationId: string,
): Promise<Array<{ id: string; name: string; email: string }>> {
  assertAdmin(viewer)

  return db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .where(eq(user.organizationId, organizationId))
    .orderBy(asc(user.name))
}

export async function getOrganizationUserEmails(
  viewer: Viewer,
  organizationId: string,
): Promise<string[]> {
  const users = await getOrganizationUsers(viewer, organizationId)
  return users.map((u) => u.email)
}

/* -------------------------------------------------------------------------- */
/* Users                                                                      */
/* -------------------------------------------------------------------------- */

export async function inviteUser(
  viewer: Viewer,
  input: { organizationId: string; name: string; email: string },
): Promise<{ userId: string }> {
  assertAdmin(viewer)

  const email = input.email.toLowerCase().trim()

  const [org] = await db
    .select({ id: organizations.id, name: organizations.name })
    .from(organizations)
    .where(eq(organizations.id, input.organizationId))
    .limit(1)
  if (!org) throw new Error('Organization not found')

  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1)
  if (existing) throw new Error('Email already invited')

  const userId = crypto.randomUUID()
  const now = new Date()

  try {
    await db.insert(user).values({
      id: userId,
      name: input.name.trim(),
      email,
      emailVerified: true,
      role: 'client',
      organizationId: org.id,
      createdAt: now,
      updatedAt: now,
    })
  } catch (error) {
    const code = (error as { code?: string; cause?: { code?: string } })
    if (code.code === '23505' || code.cause?.code === '23505') {
      throw new Error('Email already invited')
    }
    throw error
  }

  await sendMagicLink(email, { kind: 'invite', organizationName: org.name })

  return { userId }
}

export async function resendSignInLink(viewer: Viewer, userId: string): Promise<void> {
  assertAdmin(viewer)

  const [row] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)
  if (!row) throw new Error('User not found')

  await sendMagicLink(row.email)
}

/* -------------------------------------------------------------------------- */
/* Projects                                                                   */
/* -------------------------------------------------------------------------- */

export async function createProject(
  viewer: Viewer,
  input: { organizationId: string; name: string; measure: Measure },
): Promise<{ id: string }> {
  assertAdmin(viewer)

  const [row] = await db
    .insert(projects)
    .values({
      organizationId: input.organizationId,
      name: input.name.trim(),
      measure: input.measure,
    })
    .returning({ id: projects.id })

  return { id: row.id }
}

export async function updateProject(
  viewer: Viewer,
  input: {
    projectId: string
    name: string
    measure: Measure
    stage: Stage
    statusLine: string
    previewUrl?: string | null
    targetDate?: string | null
  },
): Promise<void> {
  assertAdmin(viewer)

  await db
    .update(projects)
    .set({
      name: input.name.trim(),
      measure: input.measure,
      stage: input.stage,
      statusLine: input.statusLine.trim(),
      previewUrl: emptyToNull(input.previewUrl),
      targetDate: emptyToNull(input.targetDate),
      updatedAt: new Date(),
    })
    .where(eq(projects.id, input.projectId))
}

export async function archiveProject(viewer: Viewer, projectId: string): Promise<void> {
  assertAdmin(viewer)

  const now = new Date()
  await db
    .update(projects)
    .set({ archivedAt: now, updatedAt: now })
    .where(eq(projects.id, projectId))
}

/* -------------------------------------------------------------------------- */
/* Milestones                                                                 */
/* -------------------------------------------------------------------------- */

export async function upsertMilestone(
  viewer: Viewer,
  input: {
    id?: string
    projectId: string
    title: string
    status: MilestoneStatus
    dueDate?: string | null
    position?: number
  },
): Promise<{ id: string }> {
  assertAdmin(viewer)

  const title = input.title.trim()
  const dueDate = emptyToNull(input.dueDate)

  if (input.id) {
    const [existing] = await db
      .select({
        status: milestones.status,
        completedAt: milestones.completedAt,
      })
      .from(milestones)
      .where(eq(milestones.id, input.id))
      .limit(1)
    if (!existing) throw new Error('Milestone not found')

    let completedAt: Date | null
    if (input.status === 'done') {
      completedAt = existing.status === 'done' ? (existing.completedAt ?? new Date()) : new Date()
    } else {
      completedAt = null
    }

    await db
      .update(milestones)
      .set({
        title,
        status: input.status,
        dueDate,
        completedAt,
        ...(input.position !== undefined ? { position: input.position } : {}),
      })
      .where(eq(milestones.id, input.id))

    return { id: input.id }
  }

  let position = input.position
  if (position === undefined) {
    const [last] = await db
      .select({ maxPosition: max(milestones.position) })
      .from(milestones)
      .where(eq(milestones.projectId, input.projectId))
    position = (last?.maxPosition ?? -1) + 1
  }

  const [row] = await db
    .insert(milestones)
    .values({
      projectId: input.projectId,
      title,
      status: input.status,
      dueDate,
      position,
      completedAt: input.status === 'done' ? new Date() : null,
    })
    .returning({ id: milestones.id })

  return { id: row.id }
}

export async function deleteMilestone(viewer: Viewer, milestoneId: string): Promise<void> {
  assertAdmin(viewer)

  await db.delete(milestones).where(eq(milestones.id, milestoneId))
}

export async function reorderMilestones(
  viewer: Viewer,
  input: { projectId: string; milestoneId: string; direction: 'up' | 'down' },
): Promise<void> {
  assertAdmin(viewer)

  await db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: milestones.id })
      .from(milestones)
      .where(eq(milestones.projectId, input.projectId))
      .orderBy(asc(milestones.position), asc(milestones.createdAt))

    const index = rows.findIndex((r) => r.id === input.milestoneId)
    if (index === -1) throw new Error('Milestone not found')

    const target = input.direction === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= rows.length) return

    const ordered = rows.map((r) => r.id)
    ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]

    // Normalize positions to the new order so ties never block a swap.
    for (let i = 0; i < ordered.length; i++) {
      await tx
        .update(milestones)
        .set({ position: i })
        .where(eq(milestones.id, ordered[i]))
    }
  })
}

/* -------------------------------------------------------------------------- */
/* Action items                                                               */
/* -------------------------------------------------------------------------- */

export async function upsertActionItem(
  viewer: Viewer,
  input: {
    id?: string
    projectId: string
    title: string
    detail?: string | null
    done?: boolean
  },
): Promise<{ id: string }> {
  assertAdmin(viewer)

  const title = input.title.trim()
  const detail = emptyToNull(input.detail)

  if (input.id) {
    const [existing] = await db
      .select({ done: actionItems.done, doneAt: actionItems.doneAt })
      .from(actionItems)
      .where(eq(actionItems.id, input.id))
      .limit(1)
    if (!existing) throw new Error('Action item not found')

    const done = input.done ?? existing.done
    let doneAt: Date | null
    if (done) {
      doneAt = existing.done ? (existing.doneAt ?? new Date()) : new Date()
    } else {
      doneAt = null
    }

    await db
      .update(actionItems)
      .set({ title, detail, done, doneAt })
      .where(eq(actionItems.id, input.id))

    return { id: input.id }
  }

  const done = input.done ?? false
  const [row] = await db
    .insert(actionItems)
    .values({
      projectId: input.projectId,
      title,
      detail,
      done,
      doneAt: done ? new Date() : null,
    })
    .returning({ id: actionItems.id })

  return { id: row.id }
}

export async function deleteActionItem(viewer: Viewer, actionItemId: string): Promise<void> {
  assertAdmin(viewer)

  await db.delete(actionItems).where(eq(actionItems.id, actionItemId))
}

/* -------------------------------------------------------------------------- */
/* Scope (shared deliverables)                                                */
/* -------------------------------------------------------------------------- */

type ScopeStatus = 'planned' | 'building' | 'done'

export async function updateScopeBrief(
  viewer: Viewer,
  input: { projectId: string; scopeBrief: string },
): Promise<void> {
  assertAdmin(viewer)
  await db
    .update(projects)
    .set({
      scopeBrief: input.scopeBrief.trim(),
      updatedAt: new Date(),
    })
    .where(eq(projects.id, input.projectId))
}

export async function upsertScopeItem(
  viewer: Viewer,
  input: {
    id?: string
    projectId: string
    area?: string | null
    title: string
    detail?: string | null
    status: ScopeStatus
    position?: number
  },
): Promise<{ id: string }> {
  assertAdmin(viewer)

  const now = new Date()

  if (input.id) {
    const [existing] = await db
      .select({ status: scopeItems.status, completedAt: scopeItems.completedAt })
      .from(scopeItems)
      .where(eq(scopeItems.id, input.id))
      .limit(1)

    const completedAt =
      input.status === 'done'
        ? existing?.completedAt ?? now
        : null

    await db
      .update(scopeItems)
      .set({
        area: emptyToNull(input.area),
        title: input.title.trim(),
        detail: emptyToNull(input.detail),
        status: input.status,
        completedAt,
        position: input.position ?? 0,
        updatedAt: now,
      })
      .where(eq(scopeItems.id, input.id))
    return { id: input.id }
  }

  const [{ value: maxPos }] = await db
    .select({ value: max(scopeItems.position) })
    .from(scopeItems)
    .where(eq(scopeItems.projectId, input.projectId))

  const [row] = await db
    .insert(scopeItems)
    .values({
      projectId: input.projectId,
      area: emptyToNull(input.area),
      title: input.title.trim(),
      detail: emptyToNull(input.detail),
      status: input.status,
      completedAt: input.status === 'done' ? now : null,
      position: input.position ?? (maxPos ?? -1) + 1,
    })
    .returning({ id: scopeItems.id })

  return { id: row.id }
}

export async function setScopeItemStatus(
  viewer: Viewer,
  input: { id: string; status: ScopeStatus },
): Promise<void> {
  assertAdmin(viewer)
  const now = new Date()
  const [existing] = await db
    .select({ completedAt: scopeItems.completedAt })
    .from(scopeItems)
    .where(eq(scopeItems.id, input.id))
    .limit(1)

  await db
    .update(scopeItems)
    .set({
      status: input.status,
      completedAt: input.status === 'done' ? existing?.completedAt ?? now : null,
      updatedAt: now,
    })
    .where(eq(scopeItems.id, input.id))
}

export async function deleteScopeItem(viewer: Viewer, scopeItemId: string): Promise<void> {
  assertAdmin(viewer)
  await db.delete(scopeItems).where(eq(scopeItems.id, scopeItemId))
}

export async function reorderScopeItems(
  viewer: Viewer,
  input: { projectId: string; scopeItemId: string; direction: 'up' | 'down' },
): Promise<void> {
  assertAdmin(viewer)

  const rows = await db
    .select()
    .from(scopeItems)
    .where(eq(scopeItems.projectId, input.projectId))
    .orderBy(asc(scopeItems.position), asc(scopeItems.createdAt))

  const index = rows.findIndex((r) => r.id === input.scopeItemId)
  if (index < 0) return
  const swapWith = input.direction === 'up' ? index - 1 : index + 1
  if (swapWith < 0 || swapWith >= rows.length) return

  const a = rows[index]
  const b = rows[swapWith]
  await db.update(scopeItems).set({ position: b.position }).where(eq(scopeItems.id, a.id))
  await db.update(scopeItems).set({ position: a.position }).where(eq(scopeItems.id, b.id))
}

/* -------------------------------------------------------------------------- */
/* Updates                                                                    */
/* -------------------------------------------------------------------------- */

export async function saveUpdateDraft(
  viewer: Viewer,
  input: { id?: string; projectId: string; title: string; body: string },
): Promise<{ id: string }> {
  assertAdmin(viewer)

  const title = input.title.trim()
  const body = input.body.trim()

  if (input.id) {
    const rows = await db
      .update(updates)
      .set({ title, body, updatedAt: new Date() })
      .where(eq(updates.id, input.id))
      .returning({ id: updates.id })
    if (rows.length === 0) throw new Error('Update not found')
    return { id: rows[0].id }
  }

  const [row] = await db
    .insert(updates)
    .values({
      projectId: input.projectId,
      authorId: viewer.id,
      title,
      body,
      publishedAt: null,
    })
    .returning({ id: updates.id })

  return { id: row.id }
}

export async function publishUpdate(viewer: Viewer, updateId: string): Promise<void> {
  assertAdmin(viewer)

  const [existing] = await db
    .select({
      id: updates.id,
      title: updates.title,
      body: updates.body,
      publishedAt: updates.publishedAt,
      projectId: projects.id,
      projectName: projects.name,
      organizationId: projects.organizationId,
    })
    .from(updates)
    .innerJoin(projects, eq(projects.id, updates.projectId))
    .where(eq(updates.id, updateId))
    .limit(1)

  if (!existing) throw new Error('Update not found')
  if (existing.publishedAt) return

  const now = new Date()
  // Guarded by publishedAt IS NULL so concurrent publishes only email once.
  const published = await db
    .update(updates)
    .set({ publishedAt: now, updatedAt: now })
    .where(and(eq(updates.id, updateId), isNull(updates.publishedAt)))
    .returning({ id: updates.id })

  if (published.length === 0) return

  try {
    const recipients = await getOrganizationUserEmails(viewer, existing.organizationId)
    if (recipients.length === 0) return

    const content = updatePublishedEmail({
      projectName: existing.projectName,
      updateTitle: existing.title,
      body: existing.body,
      projectId: existing.projectId,
    })
    await sendEmail({ to: recipients, ...content })
  } catch (error) {
    console.error('[email] update published failed', error)
  }
}

export async function deleteUpdate(viewer: Viewer, updateId: string): Promise<void> {
  assertAdmin(viewer)

  await db.delete(updates).where(eq(updates.id, updateId))
}

/* -------------------------------------------------------------------------- */
/* Project editor payload                                                     */
/* -------------------------------------------------------------------------- */

export async function getAdminProject(viewer: Viewer, projectId: string) {
  assertAdmin(viewer)

  const [row] = await db
    .select({
      project: projects,
      organizationName: organizations.name,
    })
    .from(projects)
    .innerJoin(organizations, eq(organizations.id, projects.organizationId))
    .where(eq(projects.id, projectId))
    .limit(1)

  if (!row) return null

  const [milestoneRows, actionItemRows, scopeItemRows, updateRows, ticketRows] =
    await Promise.all([
      db
        .select()
        .from(milestones)
        .where(eq(milestones.projectId, projectId))
        .orderBy(asc(milestones.position), asc(milestones.createdAt)),
      db
        .select()
        .from(actionItems)
        .where(eq(actionItems.projectId, projectId))
        .orderBy(asc(actionItems.done), desc(actionItems.createdAt)),
      db
        .select()
        .from(scopeItems)
        .where(eq(scopeItems.projectId, projectId))
        .orderBy(asc(scopeItems.position), asc(scopeItems.createdAt)),
      db
        .select()
        .from(updates)
        .where(eq(updates.projectId, projectId))
        .orderBy(desc(updates.createdAt)),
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
        .where(eq(tickets.projectId, projectId))
        .orderBy(desc(tickets.lastMessageAt)),
    ])

  const openTickets = ticketRows.filter((t) => t.status !== 'done')

  return {
    project: row.project,
    organizationName: row.organizationName,
    milestones: milestoneRows,
    actionItems: actionItemRows,
    scopeItems: scopeItemRows,
    updates: updateRows,
    tickets: {
      items: ticketRows,
      openCount: openTickets.length,
      needsReplyCount: openTickets.filter((t) => t.lastMessageByRole === 'client').length,
    },
  }
}
