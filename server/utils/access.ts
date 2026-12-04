// Who opened what, for the owner (2026-12-04): IAP's email and the path, never the query.

export const IAP_EMAIL_HEADER = 'x-goog-authenticated-user-email'

const STATIC = ['/_nuxt/', '/__nuxt', '/favicon.ico']

export function accessLine(
  method: string,
  url: string,
  iapEmail: string | undefined,
): string | undefined {
  if (!iapEmail) return undefined
  const path = url.split('?')[0] ?? url
  if (STATIC.some((prefix) => path.startsWith(prefix))) return undefined
  // IAP writes `accounts.google.com:<email>`.
  const email = iapEmail.slice(iapEmail.lastIndexOf(':') + 1)
  return `access ${email} ${method} ${path}`
}
