import { beforeAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import type { Viewer } from '../lib/auth/viewer'
import { createDb } from '../lib/db'
import { user } from '../lib/db/auth-schema'
import {
  organizations,
  projects,
  ticketMessages,
  tickets,
  updates,
} from '../lib/db/schema'

const testUrl = process.env.TEST_DATABASE_URL

if (testUrl) {
  process.env.DATABASE_URL = testUrl
}

const describeIsolation = testUrl ? describe : describe.skip

describeIsolation('cross-client isolation', () => {
  const db = createDb(testUrl!)

  let adminViewer: Viewer
  let clientA: Viewer
  let clientB: Viewer
  let projectA: string
  let projectB: string
  let ticketB: string
  let client: typeof import('../lib/data/client')
  let ticketData: typeof import('../lib/data/tickets')
  let admin: typeof import('../lib/data/admin')

  beforeAll(async () => {
    process.env.DATABASE_URL = testUrl!
    client = await import('../lib/data/client')
    ticketData = await import('../lib/data/tickets')
    admin = await import('../lib/data/admin')

    const [orgA] = await db
      .insert(organizations)
      .values({ name: `Iso A ${Date.now()}` })
      .returning()
    const [orgB] = await db
      .insert(organizations)
      .values({ name: `Iso B ${Date.now()}` })
      .returning()

    const now = new Date()
    const [adminUser] = await db
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: 'Admin',
        email: `admin-iso-${Date.now()}@example.com`,
        emailVerified: true,
        role: 'admin',
        createdAt: now,
        updatedAt: now,
      })
      .returning()
    const [userA] = await db
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: 'Client A',
        email: `a-iso-${Date.now()}@example.com`,
        emailVerified: true,
        role: 'client',
        organizationId: orgA.id,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
    const [userB] = await db
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: 'Client B',
        email: `b-iso-${Date.now()}@example.com`,
        emailVerified: true,
        role: 'client',
        organizationId: orgB.id,
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    const [pA] = await db
      .insert(projects)
      .values({
        organizationId: orgA.id,
        name: 'Project A',
        measure: 'website',
        stage: 'build',
      })
      .returning()
    const [pB] = await db
      .insert(projects)
      .values({
        organizationId: orgB.id,
        name: 'Project B',
        measure: 'software',
        stage: 'design',
      })
      .returning()

    await db.insert(updates).values([
      {
        projectId: pA.id,
        authorId: adminUser.id,
        title: 'Draft A',
        body: 'secret draft',
        publishedAt: null,
      },
      {
        projectId: pA.id,
        authorId: adminUser.id,
        title: 'Published A',
        body: 'visible',
        publishedAt: now,
      },
    ])

    const [tB] = await db
      .insert(tickets)
      .values({
        projectId: pB.id,
        authorId: userB.id,
        type: 'question',
        title: 'B ticket',
        status: 'open',
        lastMessageAt: now,
        lastMessageByRole: 'client',
      })
      .returning()
    await db.insert(ticketMessages).values([
      {
        ticketId: tB.id,
        authorId: userB.id,
        body: 'public',
        isInternal: false,
      },
      {
        ticketId: tB.id,
        authorId: adminUser.id,
        body: 'internal only',
        isInternal: true,
      },
    ])

    adminViewer = {
      id: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: 'admin',
      organizationId: null,
    }
    clientA = {
      id: userA.id,
      email: userA.email,
      name: userA.name,
      role: 'client',
      organizationId: orgA.id,
    }
    clientB = {
      id: userB.id,
      email: userB.email,
      name: userB.name,
      role: 'client',
      organizationId: orgB.id,
    }
    projectA = pA.id
    projectB = pB.id
    ticketB = tB.id
    void adminViewer
  }, 60_000)

  it('client A cannot see project B', async () => {
    const view = await client.getProjectView(clientA, projectB)
    expect(view).toBeNull()
    const list = await client.listProjects(clientA)
    expect(list.find((p) => p.id === projectB)).toBeUndefined()
  })

  it('client A cannot read ticket B thread', async () => {
    const thread = await ticketData.getTicketThread(clientA, ticketB, {
      includeInternal: true,
    })
    expect(thread).toBeNull()
  })

  it('client cannot create ticket on other org project', async () => {
    await expect(
      ticketData.createTicket(clientA, {
        projectId: projectB,
        type: 'question',
        title: 'Nope',
        body: 'Should fail',
      }),
    ).rejects.toThrow()
  })

  it('client cannot message other org ticket', async () => {
    await expect(
      ticketData.addMessage(clientA, {
        ticketId: ticketB,
        body: 'Nope',
      }),
    ).rejects.toThrow()
  })

  it('client reads never include drafts or internal notes', async () => {
    const view = await client.getProjectView(clientA, projectA)
    expect(view).not.toBeNull()
    expect(view!.updates.every((u) => u.title !== 'Draft A')).toBe(true)
    expect(view!.updates.some((u) => u.title === 'Published A')).toBe(true)

    const thread = await ticketData.getTicketThread(clientB, ticketB, {
      includeInternal: true,
    })
    expect(thread).not.toBeNull()
    expect(thread!.messages.every((m) => !m.isInternal)).toBe(true)
    expect(thread!.messages.some((m) => m.body === 'internal only')).toBe(false)
  })

  it('client addMessage ignores isInternal true', async () => {
    await ticketData.addMessage(clientB, {
      ticketId: ticketB,
      body: 'Trying internal',
      isInternal: true,
    })
    const rows = await db
      .select()
      .from(ticketMessages)
      .where(eq(ticketMessages.ticketId, ticketB))
    const planted = rows.find((r) => r.body === 'Trying internal')
    expect(planted).toBeTruthy()
    expect(planted!.isInternal).toBe(false)
  })

  it('admin functions throw for client viewers', async () => {
    const fns: Array<() => Promise<unknown>> = [
      () => admin.listInbox(clientA),
      () => admin.listProjectsOverview(clientA),
      () => admin.listOrganizations(clientA),
      () => admin.createOrganization(clientA, { name: 'X' }),
      () => admin.getAdminProject(clientA, projectA),
    ]
    for (const fn of fns) {
      await expect(fn()).rejects.toThrow(/Not allowed/)
    }
  })
})
