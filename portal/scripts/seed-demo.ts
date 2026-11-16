import { eq } from 'drizzle-orm'
import { db } from '../lib/db'
import { user } from '../lib/db/auth-schema'
import {
  actionItems,
  milestones,
  organizations,
  projects,
  scopeItems,
  ticketMessages,
  tickets,
  updates,
} from '../lib/db/schema'
import { env } from '../lib/env'

async function ensureOrg(name: string) {
  const [existing] = await db.select().from(organizations).where(eq(organizations.name, name)).limit(1)
  if (existing) return existing
  const [created] = await db.insert(organizations).values({ name }).returning()
  return created
}

async function ensureClient(orgId: string, name: string, email: string) {
  const [existing] = await db.select().from(user).where(eq(user.email, email)).limit(1)
  if (existing) return existing
  const now = new Date()
  const [created] = await db
    .insert(user)
    .values({
      id: crypto.randomUUID(),
      name,
      email,
      emailVerified: true,
      role: 'client',
      organizationId: orgId,
      createdAt: now,
      updatedAt: now,
    })
    .returning()
  return created
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('seed-demo refuses to run when NODE_ENV is production')
  }

  const [admin] = await db.select().from(user).where(eq(user.email, env.ADMIN_EMAIL)).limit(1)
  if (!admin) throw new Error('Run seed-admin first')

  const harbor = await ensureOrg('Harbor Dental (demo)')
  const northside = await ensureOrg('Northside Movers (demo)')

  const harborClient = await ensureClient(harbor.id, 'Alex Rivera', 'alex.harbor@example.com')
  const northClient = await ensureClient(northside.id, 'Jordan Lee', 'jordan.northside@example.com')

  async function ensureProject(orgId: string, name: string, measure: 'website' | 'software', stage: 'design' | 'build') {
    const [existing] = await db.select().from(projects).where(eq(projects.name, name)).limit(1)
    if (existing) return existing
    const [created] = await db
      .insert(projects)
      .values({
        organizationId: orgId,
        name,
        measure,
        stage,
        statusLine:
          stage === 'design'
            ? 'Wireframes in review this week.'
            : 'Building the booking flow and admin tools.',
        previewUrl: 'https://example.com',
        targetDate: '2026-12-15',
      })
      .returning()
    return created
  }

  const harborProject = await ensureProject(harbor.id, 'Harbor Dental site', 'website', 'design')
  const northProject = await ensureProject(northside.id, 'Northside ops app', 'software', 'build')

  async function seedProjectExtras(
    projectId: string,
    clientId: string,
    stageIndex: number,
  ) {
    const existingMilestones = await db.select().from(milestones).where(eq(milestones.projectId, projectId))
    if (existingMilestones.length === 0) {
      const titles = ['Kickoff', 'Design', 'Build', 'Launch']
      const statuses = titles.map((_, i) =>
        i < stageIndex ? 'done' : i === stageIndex ? 'in_progress' : 'upcoming',
      ) as Array<'done' | 'in_progress' | 'upcoming'>
      await db.insert(milestones).values(
        titles.map((title, i) => ({
          projectId,
          title,
          status: statuses[i],
          position: i,
          dueDate: `2026-${String(i + 9).padStart(2, '0')}-01`,
          completedAt: statuses[i] === 'done' ? new Date() : null,
        })),
      )
    }

    const existingActions = await db.select().from(actionItems).where(eq(actionItems.projectId, projectId))
    if (existingActions.length === 0) {
      await db.insert(actionItems).values([
        {
          projectId,
          title: 'Approve homepage copy',
          detail: 'Send any edits by Friday.',
        },
        {
          projectId,
          title: 'Share logo files',
          detail: 'SVG preferred.',
        },
      ])
    }

    const [projectRow] = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1)
    if (projectRow && !projectRow.scopeBrief?.trim()) {
      await db
        .update(projects)
        .set({
          scopeBrief:
            stageIndex === 1
              ? 'A conversion-first marketing site for Harbor Dental: homepage, services, about, and contact — designed to book consultations.'
              : 'An internal ops app for Northside Movers: booking intake, job board, and admin tools the team owns.',
        })
        .where(eq(projects.id, projectId))
    }

    const existingScope = await db.select().from(scopeItems).where(eq(scopeItems.projectId, projectId))
    const hasRichSeed = existingScope.some((s) => Boolean(s.area))
    if (existingScope.length === 0 || !hasRichSeed) {
      if (existingScope.length > 0) {
        await db.delete(scopeItems).where(eq(scopeItems.projectId, projectId))
      }
      const doneDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 4)
      const harborScope = [
        {
          area: 'Foundation',
          title: 'Brand direction & site map',
          detail: 'Palette, typography, and page structure approved.',
          status: 'done' as const,
          completedAt: doneDate,
          position: 0,
        },
        {
          area: 'Website',
          title: 'Homepage with booking CTA',
          detail: 'Hero, trust proof, services preview, and consultation path.',
          status: 'building' as const,
          completedAt: null,
          position: 1,
        },
        {
          area: 'Website',
          title: 'Services pages',
          detail: 'Core treatments with outcomes-first copy.',
          status: 'building' as const,
          completedAt: null,
          position: 2,
        },
        {
          area: 'Intake',
          title: 'Consultation request form + routing',
          detail: 'Notifies front desk immediately on submission.',
          status: 'planned' as const,
          completedAt: null,
          position: 3,
        },
        {
          area: 'Launch',
          title: 'Mobile QA & domain cutover',
          detail: 'Responsive pass, redirects, and live check.',
          status: 'planned' as const,
          completedAt: null,
          position: 4,
        },
      ]
      const northScope = [
        {
          area: 'Data',
          title: 'Jobs & customer schema',
          detail: 'Replaced the three shared spreadsheets.',
          status: 'done' as const,
          completedAt: doneDate,
          position: 0,
        },
        {
          area: 'Booking',
          title: 'Booking intake flow',
          detail: 'Capture move details, stairs, and truck size.',
          status: 'building' as const,
          completedAt: null,
          position: 1,
        },
        {
          area: 'Crew app',
          title: 'Daily job board for crews',
          detail: 'Phone-friendly day view of assigned moves.',
          status: 'building' as const,
          completedAt: null,
          position: 2,
        },
        {
          area: 'Admin',
          title: 'Dispatch & status controls',
          detail: 'Assign crews, update status, customer notes.',
          status: 'planned' as const,
          completedAt: null,
          position: 3,
        },
      ]
      await db.insert(scopeItems).values(
        (stageIndex === 1 ? harborScope : northScope).map((item) => ({
          projectId,
          ...item,
        })),
      )
    }

    const existingUpdates = await db.select().from(updates).where(eq(updates.projectId, projectId))
    if (existingUpdates.length === 0) {
      const now = new Date()
      await db.insert(updates).values([
        {
          projectId,
          authorId: admin.id,
          title: 'Kickoff notes',
          body: 'We aligned on goals and the first milestone.',
          publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 10),
        },
        {
          projectId,
          authorId: admin.id,
          title: 'Design progress',
          body: 'Homepage and services layouts are ready for review.',
          publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2),
        },
        {
          projectId,
          authorId: admin.id,
          title: 'Draft: next week plan',
          body: 'This draft should stay hidden from the client.',
          publishedAt: null,
        },
      ])
    }

    const existingTickets = await db.select().from(tickets).where(eq(tickets.projectId, projectId))
    if (existingTickets.length === 0) {
      const [openTicket] = await db
        .insert(tickets)
        .values({
          projectId,
          authorId: clientId,
          type: 'question',
          title: 'Can we add a testimonials section?',
          status: 'open',
          lastMessageAt: new Date(),
          lastMessageByRole: 'client',
        })
        .returning()
      await db.insert(ticketMessages).values({
        ticketId: openTicket.id,
        authorId: clientId,
        body: 'We have three short quotes ready if that helps.',
        isInternal: false,
      })

      const [waiting] = await db
        .insert(tickets)
        .values({
          projectId,
          authorId: clientId,
          type: 'request',
          title: 'Need evening hours on contact page',
          status: 'waiting_on_client',
          lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
          lastMessageByRole: 'admin',
        })
        .returning()
      await db.insert(ticketMessages).values([
        {
          ticketId: waiting.id,
          authorId: clientId,
          body: 'Please add Saturday hours.',
          isInternal: false,
        },
        {
          ticketId: waiting.id,
          authorId: admin.id,
          body: 'Can you confirm the exact Saturday hours?',
          isInternal: false,
        },
      ])

      const [withInternal] = await db
        .insert(tickets)
        .values({
          projectId,
          authorId: clientId,
          type: 'bug',
          title: 'Mobile menu overlaps logo',
          status: 'in_progress',
          lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
          lastMessageByRole: 'admin',
        })
        .returning()
      await db.insert(ticketMessages).values([
        {
          ticketId: withInternal.id,
          authorId: clientId,
          body: 'Seeing this on iPhone Safari.',
          isInternal: false,
        },
        {
          ticketId: withInternal.id,
          authorId: admin.id,
          body: 'Internal: check z-index on sticky header.',
          isInternal: true,
        },
        {
          ticketId: withInternal.id,
          authorId: admin.id,
          body: 'Looking into this today.',
          isInternal: false,
        },
      ])
    }
  }

  await seedProjectExtras(harborProject.id, harborClient.id, 1)
  await seedProjectExtras(northProject.id, northClient.id, 2)

  console.log('Demo data ready.')
  console.log('Clients: alex.harbor@example.com, jordan.northside@example.com')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
