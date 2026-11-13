'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin, requireViewer } from '../auth/viewer'
import * as ticketData from '../data/tickets'
import {
  safeParseForm,
  ticketCreateSchema,
  ticketMessageSchema,
  ticketStatusSchema,
} from '../validation'

export async function createTicketAction(formData: FormData) {
  const viewer = await requireViewer()
  const parsed = safeParseForm(ticketCreateSchema, {
    projectId: formData.get('projectId'),
    type: formData.get('type'),
    title: formData.get('title'),
    body: formData.get('body'),
  })
  if (!parsed.ok) return parsed
  const result = await ticketData.createTicket(viewer, parsed.data)
  revalidatePath(`/p/${parsed.data.projectId}`)
  revalidatePath('/admin')
  return { ok: true as const, ...result }
}

export async function addMessageAction(formData: FormData) {
  const viewer = await requireViewer()
  const parsed = safeParseForm(ticketMessageSchema, {
    ticketId: formData.get('ticketId'),
    body: formData.get('body'),
    isInternal: formData.get('isInternal') === 'true',
    nextStatus: formData.get('nextStatus') || undefined,
  })
  if (!parsed.ok) return parsed
  await ticketData.addMessage(viewer, parsed.data)
  revalidatePath('/admin')
  revalidatePath(`/admin/tickets/${parsed.data.ticketId}`)
  return { ok: true as const }
}

export async function setTicketStatusAction(formData: FormData) {
  const viewer = await requireViewer()
  const parsed = safeParseForm(ticketStatusSchema, {
    ticketId: formData.get('ticketId'),
    status: formData.get('status'),
  })
  if (!parsed.ok) return parsed
  await ticketData.setTicketStatus(viewer, parsed.data.ticketId, parsed.data.status)
  revalidatePath('/admin')
  revalidatePath(`/admin/tickets/${parsed.data.ticketId}`)
  return { ok: true as const }
}

export async function adminSetTicketStatusAction(formData: FormData) {
  await requireAdmin()
  return setTicketStatusAction(formData)
}
