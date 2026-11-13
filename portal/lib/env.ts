function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const env = {
  get DATABASE_URL() {
    return required('DATABASE_URL')
  },
  get TEST_DATABASE_URL() {
    return process.env.TEST_DATABASE_URL?.trim() || null
  },
  get BETTER_AUTH_SECRET() {
    return required('BETTER_AUTH_SECRET')
  },
  get BETTER_AUTH_URL() {
    return required('BETTER_AUTH_URL').replace(/\/$/, '')
  },
  get ADMIN_EMAIL() {
    return required('ADMIN_EMAIL').toLowerCase()
  },
  get EMAIL_FROM() {
    return process.env.EMAIL_FROM?.trim() || 'Solvance <portal@solvance.net>'
  },
  get RESEND_API_KEY() {
    return process.env.RESEND_API_KEY?.trim() || null
  },
}
