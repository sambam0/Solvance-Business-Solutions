'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '../auth/viewer'
import * as admin from '../data/admin'
import {
  actionItemSchema,
  inviteSchema,
  milestoneSchema,
  organizationNotesSchema,
  organizationSchema,
  projectCreateSchema,
  projectUpdateSchema,
  safeParseForm,
  scopeBriefSchema,
  scopeItemSchema,
  scopeStatusChangeSchema,
  updateDraftSchema,
} from '../validation'

export async function createOrganizationAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(organizationSchema, {
    name: formData.get('name'),
  })
  if (!parsed.ok) return parsed
  const result = await admin.createOrganization(viewer, parsed.data)
  revalidatePath('/admin/clients')
  return { ok: true as const, ...result }
}

export async function updateOrganizationNotesAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(organizationNotesSchema, {
    organizationId: formData.get('organizationId'),
    notes: formData.get('notes') ?? '',
  })
  if (!parsed.ok) return parsed
  await admin.updateOrganizationNotes(viewer, parsed.data)
  revalidatePath(`/admin/clients/${parsed.data.organizationId}`)
  return { ok: true as const }
}

export async function inviteUserAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(inviteSchema, {
    organizationId: formData.get('organizationId'),
    name: formData.get('name'),
    email: formData.get('email'),
  })
  if (!parsed.ok) return parsed
  try {
    const result = await admin.inviteUser(viewer, parsed.data)
    revalidatePath(`/admin/clients/${parsed.data.organizationId}`)
    return { ok: true as const, ...result }
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : 'Invite failed',
    }
  }
}

export async function resendSignInLinkAction(formData: FormData) {
  const viewer = await requireAdmin()
  const userId = String(formData.get('userId') || '')
  await admin.resendSignInLink(viewer, userId)
  return { ok: true as const }
}

export async function createProjectAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(projectCreateSchema, {
    organizationId: formData.get('organizationId'),
    name: formData.get('name'),
    measure: formData.get('measure'),
  })
  if (!parsed.ok) return parsed
  const result = await admin.createProject(viewer, parsed.data)
  revalidatePath(`/admin/clients/${parsed.data.organizationId}`)
  revalidatePath('/admin')
  return { ok: true as const, ...result }
}

export async function updateProjectAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(projectUpdateSchema, {
    projectId: formData.get('projectId'),
    name: formData.get('name'),
    measure: formData.get('measure'),
    stage: formData.get('stage'),
    statusLine: formData.get('statusLine') ?? '',
    previewUrl: formData.get('previewUrl') ?? '',
    targetDate: formData.get('targetDate') || null,
  })
  if (!parsed.ok) return parsed
  await admin.updateProject(viewer, parsed.data)
  revalidatePath(`/admin/projects/${parsed.data.projectId}`)
  revalidatePath(`/p/${parsed.data.projectId}`)
  revalidatePath('/admin')
  return { ok: true as const }
}

export async function archiveProjectAction(formData: FormData) {
  const viewer = await requireAdmin()
  const projectId = String(formData.get('projectId') || '')
  await admin.archiveProject(viewer, projectId)
  revalidatePath('/admin')
  revalidatePath(`/admin/projects/${projectId}`)
  return { ok: true as const }
}

export async function upsertMilestoneAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(milestoneSchema, {
    id: formData.get('id') || undefined,
    projectId: formData.get('projectId'),
    title: formData.get('title'),
    status: formData.get('status'),
    dueDate: formData.get('dueDate') || null,
    position: formData.get('position')
      ? Number(formData.get('position'))
      : undefined,
  })
  if (!parsed.ok) return parsed
  const result = await admin.upsertMilestone(viewer, parsed.data)
  revalidatePath(`/admin/projects/${parsed.data.projectId}`)
  return { ok: true as const, ...result }
}

export async function deleteMilestoneAction(formData: FormData) {
  const viewer = await requireAdmin()
  const projectId = String(formData.get('projectId') || '')
  const id = String(formData.get('id') || '')
  await admin.deleteMilestone(viewer, id)
  revalidatePath(`/admin/projects/${projectId}`)
  return { ok: true as const }
}

export async function reorderMilestoneAction(formData: FormData) {
  const viewer = await requireAdmin()
  const projectId = String(formData.get('projectId') || '')
  const milestoneId = String(formData.get('milestoneId') || '')
  const direction = String(formData.get('direction') || 'up') as 'up' | 'down'
  await admin.reorderMilestones(viewer, { projectId, milestoneId, direction })
  revalidatePath(`/admin/projects/${projectId}`)
  return { ok: true as const }
}

export async function upsertActionItemAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(actionItemSchema, {
    id: formData.get('id') || undefined,
    projectId: formData.get('projectId'),
    title: formData.get('title'),
    detail: formData.get('detail') || null,
    done: formData.get('done') === 'true',
  })
  if (!parsed.ok) return parsed
  const result = await admin.upsertActionItem(viewer, parsed.data)
  revalidatePath(`/admin/projects/${parsed.data.projectId}`)
  return { ok: true as const, ...result }
}

export async function deleteActionItemAction(formData: FormData) {
  const viewer = await requireAdmin()
  const projectId = String(formData.get('projectId') || '')
  const id = String(formData.get('id') || '')
  await admin.deleteActionItem(viewer, id)
  revalidatePath(`/admin/projects/${projectId}`)
  return { ok: true as const }
}

export async function updateScopeBriefAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(scopeBriefSchema, {
    projectId: formData.get('projectId'),
    scopeBrief: formData.get('scopeBrief') ?? '',
  })
  if (!parsed.ok) return parsed
  await admin.updateScopeBrief(viewer, parsed.data)
  revalidatePath(`/admin/projects/${parsed.data.projectId}`)
  revalidatePath(`/p/${parsed.data.projectId}`)
  return { ok: true as const }
}

export async function upsertScopeItemAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(scopeItemSchema, {
    id: formData.get('id') || undefined,
    projectId: formData.get('projectId'),
    area: formData.get('area') || null,
    title: formData.get('title'),
    detail: formData.get('detail') || null,
    status: formData.get('status'),
    position: formData.get('position')
      ? Number(formData.get('position'))
      : undefined,
  })
  if (!parsed.ok) return parsed
  const result = await admin.upsertScopeItem(viewer, parsed.data)
  revalidatePath(`/admin/projects/${parsed.data.projectId}`)
  revalidatePath(`/p/${parsed.data.projectId}`)
  return { ok: true as const, ...result }
}

export async function setScopeItemStatusAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(scopeStatusChangeSchema, {
    id: formData.get('id'),
    projectId: formData.get('projectId'),
    status: formData.get('status'),
  })
  if (!parsed.ok) return parsed
  await admin.setScopeItemStatus(viewer, {
    id: parsed.data.id,
    status: parsed.data.status,
  })
  revalidatePath(`/admin/projects/${parsed.data.projectId}`)
  revalidatePath(`/p/${parsed.data.projectId}`)
  return { ok: true as const }
}

export async function deleteScopeItemAction(formData: FormData) {
  const viewer = await requireAdmin()
  const projectId = String(formData.get('projectId') || '')
  const id = String(formData.get('id') || '')
  await admin.deleteScopeItem(viewer, id)
  revalidatePath(`/admin/projects/${projectId}`)
  revalidatePath(`/p/${projectId}`)
  return { ok: true as const }
}

export async function reorderScopeItemAction(formData: FormData) {
  const viewer = await requireAdmin()
  const projectId = String(formData.get('projectId') || '')
  const scopeItemId = String(formData.get('scopeItemId') || '')
  const direction = String(formData.get('direction') || 'up') as 'up' | 'down'
  await admin.reorderScopeItems(viewer, { projectId, scopeItemId, direction })
  revalidatePath(`/admin/projects/${projectId}`)
  revalidatePath(`/p/${projectId}`)
  return { ok: true as const }
}

export async function saveUpdateDraftAction(formData: FormData) {
  const viewer = await requireAdmin()
  const parsed = safeParseForm(updateDraftSchema, {
    id: formData.get('id') || undefined,
    projectId: formData.get('projectId'),
    title: formData.get('title'),
    body: formData.get('body'),
  })
  if (!parsed.ok) return parsed
  const result = await admin.saveUpdateDraft(viewer, parsed.data)
  revalidatePath(`/admin/projects/${parsed.data.projectId}`)
  return { ok: true as const, ...result }
}

export async function publishUpdateAction(formData: FormData) {
  const viewer = await requireAdmin()
  const updateId = String(formData.get('updateId') || '')
  const projectId = String(formData.get('projectId') || '')
  await admin.publishUpdate(viewer, updateId)
  revalidatePath(`/admin/projects/${projectId}`)
  revalidatePath(`/p/${projectId}`)
  revalidatePath('/admin')
  return { ok: true as const }
}

export async function deleteUpdateAction(formData: FormData) {
  const viewer = await requireAdmin()
  const updateId = String(formData.get('updateId') || '')
  const projectId = String(formData.get('projectId') || '')
  await admin.deleteUpdate(viewer, updateId)
  revalidatePath(`/admin/projects/${projectId}`)
  return { ok: true as const }
}
