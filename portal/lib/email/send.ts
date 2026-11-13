import { Resend } from 'resend'
import { env } from '../env'

export type SendEmailInput = {
  to: string | string[]
  subject: string
  text: string
  html?: string
}

export async function sendEmail(input: SendEmailInput): Promise<void> {
  const recipients = Array.isArray(input.to) ? input.to : [input.to]
  const apiKey = env.RESEND_API_KEY

  if (!apiKey) {
    console.log('[email:console]', {
      to: recipients,
      subject: input.subject,
      text: input.text,
      html: input.html,
    })
    return
  }

  const resend = new Resend(apiKey)
  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: recipients,
    subject: input.subject,
    text: input.text,
    html: input.html ?? `<pre style="font-family:system-ui,sans-serif;white-space:pre-wrap">${escapeHtml(input.text)}</pre>`,
  })

  if (error) {
    throw new Error(error.message)
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
