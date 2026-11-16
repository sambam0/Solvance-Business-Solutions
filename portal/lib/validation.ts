import { z } from 'zod'

const title = z.string().trim().min(1).max(120)
const body = z.string().trim().min(1).max(10_000)
const httpsUrl = z
  .string()
  .trim()
  .url()
  .refine((value) => value.startsWith('https://'), {
    message: 'Preview URL must use https',
  })

export const emailSchema = z.string().trim().email().transform((v) => v.toLowerCase())

export const loginSchema = z.object({
  email: emailSchema,
  next: z.string().optional(),
})

export const organizationSchema = z.object({
  name: title,
})

export const organizationNotesSchema = z.object({
  organizationId: z.string().uuid(),
  notes: z.string().max(8_000),
})

export const inviteSchema = z.object({
  organizationId: z.string().uuid(),
  name: title,
  email: emailSchema,
})

export const projectCreateSchema = z.object({
  organizationId: z.string().uuid(),
  name: title,
  measure: z.enum(['website', 'software', 'ai', 'training']),
})

export const projectUpdateSchema = z.object({
  projectId: z.string().uuid(),
  name: title,
  measure: z.enum(['website', 'software', 'ai', 'training']),
  stage: z.enum(['discovery', 'design', 'build', 'review', 'live', 'support']),
  statusLine: z.string().trim().max(140),
  previewUrl: z.union([httpsUrl, z.literal('')]).nullable().optional(),
  targetDate: z.string().nullable().optional(),
})

export const milestoneSchema = z.object({
  id: z.string().uuid().optional(),
  projectId: z.string().uuid(),
  title: title,
  status: z.enum(['upcoming', 'in_progress', 'done']),
  dueDate: z.string().nullable().optional(),
  position: z.number().int().optional(),
})

export const actionItemSchema = z.object({
  id: z.string().uuid().optional(),
  projectId: z.string().uuid(),
  title: title,
  detail: z.string().trim().max(2000).nullable().optional(),
  done: z.boolean().optional(),
})

export const scopeBriefSchema = z.object({
  projectId: z.string().uuid(),
  scopeBrief: z.string().max(12_000),
})

export const scopeItemSchema = z.object({
  id: z.string().uuid().optional(),
  projectId: z.string().uuid(),
  area: z.string().trim().max(80).nullable().optional(),
  title: title,
  detail: z.string().trim().max(2000).nullable().optional(),
  status: z.enum(['planned', 'building', 'done']),
  position: z.number().int().optional(),
})

export const scopeStatusChangeSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  status: z.enum(['planned', 'building', 'done']),
})

export const updateDraftSchema = z.object({
  id: z.string().uuid().optional(),
  projectId: z.string().uuid(),
  title: title,
  body,
})

export const ticketCreateSchema = z.object({
  projectId: z.string().uuid(),
  type: z.enum(['question', 'request', 'bug']),
  title: title,
  body,
})

export const ticketMessageSchema = z.object({
  ticketId: z.string().uuid(),
  body,
  isInternal: z.boolean().optional(),
  nextStatus: z
    .enum(['open', 'in_progress', 'waiting_on_client', 'done'])
    .optional(),
})

export const ticketStatusSchema = z.object({
  ticketId: z.string().uuid(),
  status: z.enum(['open', 'in_progress', 'waiting_on_client', 'done']),
})

export function safeParseForm<T extends z.ZodTypeAny>(schema: T, data: unknown) {
  const result = schema.safeParse(data)
  if (result.success) {
    return { ok: true as const, data: result.data as z.infer<T> }
  }
  const fieldErrors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0]
    if (typeof key === 'string' && !fieldErrors[key]) {
      fieldErrors[key] = issue.message
    }
  }
  return {
    ok: false as const,
    error: 'Please fix the highlighted fields.',
    fieldErrors,
  }
}
