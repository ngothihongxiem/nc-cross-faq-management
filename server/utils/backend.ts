import type { H3Event } from 'h3'
import { IAP_HEADER, backendHeaders, cachedIdTokens, metadataIdToken } from './backendAuth'
import { backendError, backendHost, statusOf } from './backendError'

const idToken = cachedIdTokens(metadataIdToken)

// Calls the backend's admin API for this request's user; a failure becomes an error the app's
// pages understand.
export async function fromBackend<T>(
  event: H3Event,
  path: string,
  query?: Record<string, string>,
): Promise<T> {
  const { backendUrl, backendAudience } = useRuntimeConfig(event)
  let headers: Record<string, string>
  try {
    headers = await backendHeaders(
      backendAudience,
      getRequestHeader(event, IAP_HEADER),
      idToken,
    )
  } catch {
    // backendHeaders has logged why.
    throw createError(backendError(undefined))
  }
  try {
    // Typed by the backend's own schema (types/backend.d.ts), not Nitro's routes.
    return (await $fetch(path, { baseURL: backendUrl, query, headers })) as T
  } catch (error) {
    const status = statusOf(error)
    if (status === undefined) console.warn('backend unreachable', backendHost(backendUrl))
    else if (status === 401 || status === 403) console.warn('backend refused the call', status)
    throw createError(backendError(status))
  }
}
