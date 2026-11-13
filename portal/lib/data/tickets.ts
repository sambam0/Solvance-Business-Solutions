import { and, asc, eq, isNull } from 'drizzle-orm'
import type { Viewer } from '../auth/viewer'
import { db } from '../db'
import { user } from '../db/auth-schema'
import { organizations, projects, ticketMessages, tickets } from '../db/schema'
import { env } from '../env'
import { sendEmail } from '../email/send'
import { adminReplyEmail, clientReplyEmail, newTicketEmail } from '../email/templates'

export type TicketThread = {
  ticket: {
    id: string
    projectId: string
    projectName: string
    organizationId: string
    organizationName: string
    title: string
    type: string
    status: string
    authorId: string
    lastMessageAt: Date
  }
  messages: Array<{
    id: string
    body: string
    isInternal: boolean
    createdAt: Date
    authorId: string
    authorName: string
    authorRole: string
  }>
}

async function loadAccessibleTicket(viewer: Viewer, ticketId: string) {
  const orgId = viewer.role === 'admin' ? null : viewer.organizationId
  if (viewer.role === 'client' && !orgId) return null

  const [row] = await db
    .select({
      id: tickets.id,
      projectId: tickets.projectId,
      projectName: projects.name,
      organizationId: projects.organizationId,
      organizationName: organizations.name,
      title: tickets.title,
      type: tickets.type,
      status: tickets.status,
      authorId: tickets.authorId,
      lastMessageAt: tickets.lastMessageAt,
    })
    .from(tickets)
    .innerJoin(projects, eq(projects.id, tickets.projectId))
    .innerJoin(organizations, eq(organizations.id, projects.organizationId))
    .where(
      and(
        eq(tickets.id, ticketId),
        isNull(projects.archivedAt),
        orgId ? eq(projects.organizationId, orgId) : undefined,
      ),
    )
    .limit(1)

  return row ?? null
}

export async function getTicketThread(
  viewer: Viewer,
  ticketId: string,
  opts: { includeInternal: boolean },
): Promise<TicketThread | null> {
  const ticket = await loadAccessibleTicket(viewer, ticketId)
  if (!ticket) return null

  const includeInternal = opts.includeInternal && viewer.role === 'admin'
  const messageRows = await db
    .select({
      id: ticketMessages.id,
      body: ticketMessages.body,
      isInternal: ticketMessages.isInternal,
      createdAt: ticketMessages.createdAt,
      authorId: ticketMessages.authorId,
      authorName: user.name,
      authorRole: user.role,
    })
    .from(ticketMessages)
    .innerJoin(user, eq(user.id, ticketMessages.authorId))
    .where(
      and(
        eq(ticketMessages.ticketId, ticketId),
        includeInternal ? undefined : eq(ticketMessages.isInternal, false),
      ),
    )
    .orderBy(asc(ticketMessages.createdAt))

  return { ticket, messages: messageRows }
}

export async function createTicket(
  viewer: Viewer,
  input: {
    projectId: string
    type: 'question' | 'request' | 'bug'
    title: string
    body: string
  },
): Promise<{ ticketId: string }> {
  const orgId = viewer.role === 'admin' ? null : viewer.organizationId
  if (viewer.role === 'client' && !orgId) {
    throw new Error('Not allowed')
  }

  const [project] = await db
    .select({
      id: projects.id,
      organizationId: projects.organizationId,
      organizationName: organizations.name,
    })
    .from(projects)
    .innerJoin(organizations, eq(organizations.id, projects.organizationId))
    .where(
      and(
        eq(projects.id, input.projectId),
        isNull(projects.archivedAt),
        orgId ? eq(projects.organizationId, orgId) : undefined,
      ),
    )
    .limit(1)

  if (!project) throw new Error('Not allowed')

  const ticketId = await db.transaction(async (tx) => {
    const [ticket] = await tx
      .insert(tickets)
      .values({
        projectId: project.id,
        authorId: viewer.id,
        type: input.type,
        title: input.title,
        status: 'open',
        lastMessageAt: new Date(),
        lastMessageByRole: viewer.role,
      })
      .returning({ id: tickets.id })

    await tx.insert(ticketMessages).values({
      ticketId: ticket.id,
      authorId: viewer.id,
      body: input.body,
      isInternal: false,
    })

    return ticket.id
  })

  try {
    const content = newTicketEmail({
      organizationName: project.organizationName,
      ticketTitle: input.title,
      ticketType: input.type,
      body: input.body,
      ticketId,
    })
    await sendEmail({ to: env.ADMIN_EMAIL, ...content })
  } catch (error) {
    console.error('[email] new ticket failed', error)
  }

  return { ticketId }
}

export async function addMessage(
  viewer: Viewer,
  input: {
    ticketId: string
    body: string
    isInternal?: boolean
    nextStatus?: 'open' | 'in_progress' | 'waiting_on_client' | 'done'
  },
): Promise<void> {
  const ticket = await loadAccessibleTicket(viewer, input.ticketId)
  if (!ticket) throw new Error('Not allowed')

  const isInternal = viewer.role === 'admin' && !!input.isInternal
  const now = new Date()

  let nextStatus = ticket.status
  if (!isInternal) {
    if (viewer.role === 'client' && (ticket.status === 'waiting_on_client' || ticket.status === 'done')) {
      nextStatus = 'open'
    } else if (viewer.role === 'admin' && input.nextStatus) {
      nextStatus = input.nextStatus
    }
  }

  await db.transaction(async (tx) => {
    await tx.insert(ticketMessages).values({
      ticketId: ticket.id,
      authorId: viewer.id,
      body: input.body,
      isInternal,
    })

    if (!isInternal) {
      await tx
        .update(tickets)
        .set({
          status: nextStatus as typeof tickets.$inferInsert.status,
          lastMessageAt: now,
          lastMessageByRole: viewer.role,
          updatedAt: now,
        })
        .where(eq(tickets.id, ticket.id))
    }
  })

  if (isInternal) return

  try {
    if (viewer.role === 'client') {
      const content = clientReplyEmail({
        organizationName: ticket.organizationName,
        ticketTitle: ticket.title,
        body: input.body,
        ticketId: ticket.id,
      })
      await sendEmail({ to: env.ADMIN_EMAIL, ...content })
    } else {
      const recipients = await db
        .select({ email: user.email })
        .from(user)
        .where(eq(user.organizationId, ticket.organizationId))
      if (recipients.length) {
        const content = adminReplyEmail({
          ticketTitle: ticket.title,
          body: input.body,
          projectId: ticket.projectId,
          ticketId: ticket.id,
        })
        await sendEmail({
          to: recipients.map((r) => r.email),
          ...content,
        })
      }
    }
  } catch (error) {
    console.error('[email] ticket reply failed', error)
  }
}

export async function setTicketStatus(
  viewer: Viewer,
  ticketId: string,
  status: 'open' | 'in_progress' | 'waiting_on_client' | 'done',
): Promise<void> {
  const ticket = await loadAccessibleTicket(viewer, ticketId)
  if (!ticket) throw new Error('Not allowed')

  if (viewer.role === 'client') {
    if (status !== 'done') throw new Error('Not allowed')
  }

  await db
    .update(tickets)
    .set({ status, updatedAt: new Date() })
    .where(eq(tickets.id, ticketId))
}
