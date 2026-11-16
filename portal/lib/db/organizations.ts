import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const organizations = pgTable('organizations', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  /** Private admin notes — never shown to clients. */
  notes: text('notes').default('').notNull(),
  notesUpdatedAt: timestamp('notes_updated_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})

export type Organization = typeof organizations.$inferSelect
