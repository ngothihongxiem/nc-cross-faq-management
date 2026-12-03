import { statusOf } from './backendError'

// On Cloud Run the backend sits behind IAP: the app proves it is itself with its service account's
// ID token, and forwards the IAP assertion of the user it is calling for.

export const IAP_HEADER = 'x-goog-iap-jwt-assertion'
export const USER_HEADER = 'x-faq-user-assertion'
// Google's ID tokens last an hour.
export const TOKEN_REUSE_MS = 50 * 60 * 1000

const METADATA_IDENTITY =
  'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity'

type IdToken = (audience: string) => Promise<string>

// The service account's ID token, from Cloud Run's metadata server.
export function metadataIdToken(audience: string): Promise<string> {
  return $fetch<string>(METADATA_IDENTITY, {
    query: { audience },
    headers: { 'Metadata-Flavor': 'Google' },
    responseType: 'text',
  })
}

// One token per audience, reused for TOKEN_REUSE_MS; a failed fetch is not kept.
export function cachedIdTokens(fetchToken: IdToken, now: () => number = Date.now): IdToken {
  const tokens = new Map<string, { token: Promise<string>; fetchedAt: number }>()
  return (audience) => {
    const kept = tokens.get(audience)
    if (kept && now() - kept.fetchedAt < TOKEN_REUSE_MS) return kept.token
    const token = fetchToken(audience)
    tokens.set(audience, { token, fetchedAt: now() })
    token.catch(() => {
      if (tokens.get(audience)?.token === token) tokens.delete(audience)
    })
    return token
  }
}

// No audience (locally): no headers, the local backend checks no caller.
export async function backendHeaders(
  audience: string,
  userAssertion: string | undefined,
  idToken: IdToken,
): Promise<Record<string, string>> {
  if (!audience) return {}
  let token: string
  try {
    token = await idToken(audience)
  } catch (error) {
    // Its status is the metadata server's, not the backend's: drop it, so the call is a 503.
    console.warn('ID token failed', statusOf(error))
    throw new Error('ID token unavailable')
  }
  const headers: Record<string, string> = { authorization: `Bearer ${token}` }
  if (userAssertion) headers[USER_HEADER] = userAssertion
  return headers
}
