import { createAuthEndpoint } from '@better-auth/core/api'
import { APIError } from '@better-auth/core/error'
import { setSessionCookie } from 'better-auth/cookies'
import * as z from 'zod'
import { isDevLoginEnabled, resolveDevLoginEmail } from './dev'

/**
 * Local-only one-click sign-in. Registered only when isDevLoginEnabled().
 * Creates a real session for a seeded user — no email needed.
 */
export function devLoginPlugin() {
  return {
    id: 'dev-login',
    endpoints: {
      devSignIn: createAuthEndpoint(
        '/dev/sign-in',
        {
          method: 'POST',
          body: z.object({
            optionId: z.string().min(1),
          }),
          metadata: {
            openapi: {
              description: 'Development-only sign-in bypass',
            },
          },
        },
        async (ctx) => {
          if (!isDevLoginEnabled()) {
            throw new APIError('NOT_FOUND', { message: 'Not found' })
          }

          const email = resolveDevLoginEmail(ctx.body.optionId)
          if (!email) {
            throw new APIError('BAD_REQUEST', { message: 'Unknown option' })
          }

          const found = await ctx.context.internalAdapter.findUserByEmail(email)
          if (!found?.user) {
            throw new APIError('BAD_REQUEST', {
              message: `No user for ${email}. Run npm run seed:admin and npm run seed:demo.`,
            })
          }

          const session = await ctx.context.internalAdapter.createSession(
            found.user.id,
          )
          if (!session) {
            throw new APIError('INTERNAL_SERVER_ERROR', {
              message: 'Could not create session',
            })
          }

          await setSessionCookie(ctx, {
            session,
            user: found.user,
          })

          return ctx.json({ ok: true as const, role: (found.user as { role?: string }).role ?? 'client' })
        },
      ),
    },
  }
}
