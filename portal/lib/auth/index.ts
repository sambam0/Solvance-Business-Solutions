import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { magicLink } from 'better-auth/plugins'
import { eq } from 'drizzle-orm'
import { db } from '../db'
import * as authSchema from '../db/auth-schema'
import { env } from '../env'
import { sendEmail } from '../email/send'
import { inviteEmail, signInEmail } from '../email/templates'
import { isDevLoginEnabled } from './dev'
import { devLoginPlugin } from './dev-plugin'

function toConfirmUrl(verificationUrl: string) {
  const encoded = encodeURIComponent(verificationUrl)
  return `${env.BETTER_AUTH_URL}/login/confirm?u=${encoded}`
}

export const auth = betterAuth({
  appName: 'Solvance Portal',
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: authSchema,
  }),
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'client',
        input: false,
      },
      organizationId: {
        type: 'string',
        required: false,
        defaultValue: null,
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    storage: 'database',
    window: 60,
    max: 10,
  },
  plugins: [
    magicLink({
      expiresIn: 60 * 15,
      disableSignUp: true,
      sendMagicLink: async ({ email, url }, ctx) => {
        const confirmUrl = toConfirmUrl(url)
        const metadata = ctx?.body && typeof ctx.body === 'object'
          ? (ctx.body as { metadata?: { kind?: string; organizationName?: string; projectName?: string } }).metadata
          : undefined

        const content =
          metadata?.kind === 'invite'
            ? inviteEmail({
                confirmUrl,
                organizationName: metadata.organizationName || 'your project',
                projectName: metadata.projectName,
              })
            : signInEmail(confirmUrl)

        await sendEmail({
          to: email,
          subject: content.subject,
          text: content.text,
        })
      },
    }),
    ...(isDevLoginEnabled() ? [devLoginPlugin()] : []),
  ],
})

export async function findUserByEmail(email: string) {
  const [row] = await db
    .select()
    .from(authSchema.user)
    .where(eq(authSchema.user.email, email.toLowerCase().trim()))
    .limit(1)
  return row ?? null
}

export type SessionUser = {
  id: string
  email: string
  name: string
  role: 'admin' | 'client'
  organizationId: string | null
}
