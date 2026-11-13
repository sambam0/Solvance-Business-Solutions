import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { user } from './auth-schema'
import { organizations } from './organizations'

export { organizations }
export type { Organization } from './organizations'

export const measureEnum = pgEnum('measure', [
  'website',
  'software',
  'ai',
  'training',
])

export const projectStageEnum = pgEnum('project_stage', [
  'discovery',
  'design',
  'build',
  'review',
  'live',
  'support',
])

export const milestoneStatusEnum = pgEnum('milestone_status', [
  'upcoming',
  'in_progress',
  'done',
])

export const ticketTypeEnum = pgEnum('ticket_type', [
  'question',
  'request',
  'bug',
])

export const ticketStatusEnum = pgEnum('ticket_status', [
  'open',
  'in_progress',
  'waiting_on_client',
  'done',
])

export const authorRoleEnum = pgEnum('author_role', ['admin', 'client'])

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    measure: measureEnum('measure').notNull(),
    stage: projectStageEnum('stage').default('discovery').notNull(),
    statusLine: text('status_line').default('').notNull(),
    previewUrl: text('preview_url'),
    targetDate: date('target_date'),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('projects_organization_id_idx').on(table.organizationId)],
)

export const milestones = pgTable('milestones', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  status: milestoneStatusEnum('status').default('upcoming').notNull(),
  dueDate: date('due_date'),
  position: integer('position').notNull().default(0),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})

export const actionItems = pgTable('action_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  detail: text('detail'),
  done: boolean('done').default(false).notNull(),
  doneAt: timestamp('done_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})

export const updates = pgTable(
  'updates',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    authorId: text('author_id')
      .notNull()
      .references(() => user.id, { onDelete: 'restrict' }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('updates_project_published_idx').on(table.projectId, table.publishedAt),
  ],
)

export const tickets = pgTable(
  'tickets',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    authorId: text('author_id')
      .notNull()
      .references(() => user.id, { onDelete: 'restrict' }),
    type: ticketTypeEnum('type').notNull(),
    title: text('title').notNull(),
    status: ticketStatusEnum('status').default('open').notNull(),
    lastMessageAt: timestamp('last_message_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    lastMessageByRole: authorRoleEnum('last_message_by_role').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('tickets_project_id_idx').on(table.projectId),
    index('tickets_status_last_message_idx').on(table.status, table.lastMessageAt),
  ],
)

export const ticketMessages = pgTable(
  'ticket_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ticketId: uuid('ticket_id')
      .notNull()
      .references(() => tickets.id, { onDelete: 'cascade' }),
    authorId: text('author_id')
      .notNull()
      .references(() => user.id, { onDelete: 'restrict' }),
    body: text('body').notNull(),
    isInternal: boolean('is_internal').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('ticket_messages_ticket_created_idx').on(table.ticketId, table.createdAt),
  ],
)

export type Project = typeof projects.$inferSelect
export type Milestone = typeof milestones.$inferSelect
export type ActionItem = typeof actionItems.$inferSelect
export type Update = typeof updates.$inferSelect
export type Ticket = typeof tickets.$inferSelect
export type TicketMessage = typeof ticketMessages.$inferSelect
