import { eq } from 'drizzle-orm'
import { db } from '../lib/db'
import { user } from '../lib/db/auth-schema'
import { env } from '../lib/env'

async function main() {
  const email = env.ADMIN_EMAIL
  const existing = await db.select().from(user).where(eq(user.email, email)).limit(1)
  if (existing[0]) {
    if (existing[0].role !== 'admin') {
      await db.update(user).set({ role: 'admin', organizationId: null }).where(eq(user.id, existing[0].id))
      console.log('Updated existing user to admin:', email)
    } else {
      console.log('Admin already exists:', email)
    }
    return
  }

  const id = crypto.randomUUID()
  const now = new Date()
  await db.insert(user).values({
    id,
    name: 'Sam',
    email,
    emailVerified: true,
    role: 'admin',
    organizationId: null,
    createdAt: now,
    updatedAt: now,
  })
  console.log('Created admin:', email)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
