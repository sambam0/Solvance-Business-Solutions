import { env } from '../env'

function appUrl(path: string) {
  return `${env.BETTER_AUTH_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export function signInEmail(confirmUrl: string) {
  return {
    subject: 'Your Solvance sign-in link',
    text: [
      'Use this link to sign in to your Solvance project space:',
      confirmUrl,
      '',
      'This link works for 15 minutes. If you did not request it, ignore this email.',
    ].join('\n'),
  }
}

export function inviteEmail(opts: {
  confirmUrl: string
  organizationName: string
  projectName?: string | null
}) {
  const target = opts.projectName || opts.organizationName
  return {
    subject: 'Your project space at Solvance',
    text: [
      `Sam has set up a space where you can follow ${target}, see the work in progress, and send questions.`,
      '',
      'Sign in here:',
      opts.confirmUrl,
      '',
      'This link works for 15 minutes. If you did not expect this email, ignore it.',
    ].join('\n'),
  }
}

export function newTicketEmail(opts: {
  organizationName: string
  ticketTitle: string
  ticketType: string
  body: string
  ticketId: string
}) {
  return {
    subject: `${opts.organizationName}: ${opts.ticketTitle}`,
    text: [
      `Type: ${opts.ticketType}`,
      '',
      opts.body,
      '',
      appUrl(`/admin/tickets/${opts.ticketId}`),
    ].join('\n'),
  }
}

export function clientReplyEmail(opts: {
  organizationName: string
  ticketTitle: string
  body: string
  ticketId: string
}) {
  return {
    subject: `${opts.organizationName}: ${opts.ticketTitle}`,
    text: [
      'New reply from the client:',
      '',
      opts.body,
      '',
      appUrl(`/admin/tickets/${opts.ticketId}`),
    ].join('\n'),
  }
}

export function adminReplyEmail(opts: {
  ticketTitle: string
  body: string
  projectId: string
  ticketId: string
}) {
  return {
    subject: `Re: ${opts.ticketTitle}`,
    text: [
      opts.body,
      '',
      appUrl(`/p/${opts.projectId}/tickets/${opts.ticketId}`),
    ].join('\n'),
  }
}

export function updatePublishedEmail(opts: {
  projectName: string
  updateTitle: string
  body: string
  projectId: string
}) {
  return {
    subject: `${opts.projectName}: ${opts.updateTitle}`,
    text: [
      opts.body,
      '',
      appUrl(`/p/${opts.projectId}`),
    ].join('\n'),
  }
}
