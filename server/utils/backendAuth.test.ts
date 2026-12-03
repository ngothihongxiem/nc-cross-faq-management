import { describe, expect, it, vi } from 'vitest'
import { TOKEN_REUSE_MS, backendHeaders, cachedIdTokens } from './backendAuth'
import { statusOf } from './backendError'

describe('backendHeaders', () => {
  it('sends nothing without an audience (locally)', async () => {
    const idToken = vi.fn(async () => 'tok')

    expect(await backendHeaders('', 'a.b.c', idToken)).toEqual({})
    expect(idToken).not.toHaveBeenCalled()
  })

  it('sends the app’s token and forwards the user’s assertion', async () => {
    const idToken = vi.fn(async () => 'tok')

    expect(await backendHeaders('client-id', 'a.b.c', idToken)).toEqual({
      authorization: 'Bearer tok',
      'x-faq-user-assertion': 'a.b.c',
    })
    expect(idToken).toHaveBeenCalledWith('client-id')
  })

  it('fails without a status when the token cannot be had, so it is not taken for the backend’s', async () => {
    const metadataNotFound = Object.assign(new Error('404 Not Found'), { statusCode: 404 })
    const failed = await backendHeaders('client-id', 'a.b.c', async () => {
      throw metadataNotFound
    }).catch((error: unknown) => error)

    expect(failed).toBeInstanceOf(Error)
    expect(statusOf(failed)).toBeUndefined()
  })

  it('sends only the token when there is no user assertion', async () => {
    expect(await backendHeaders('client-id', undefined, async () => 'tok')).toEqual({
      authorization: 'Bearer tok',
    })
  })
})

describe('cachedIdTokens', () => {
  it('reuses a token for 50 minutes, then fetches a new one', async () => {
    let now = 0
    const fetchToken = vi.fn(async () => `tok-${fetchToken.mock.calls.length}`)
    const idToken = cachedIdTokens(fetchToken, () => now)

    expect(await idToken('aud')).toBe('tok-1')
    now = TOKEN_REUSE_MS - 1
    expect(await idToken('aud')).toBe('tok-1')
    now = TOKEN_REUSE_MS
    expect(await idToken('aud')).toBe('tok-2')
    expect(fetchToken).toHaveBeenCalledTimes(2)
  })

  it('keeps one token per audience', async () => {
    const fetchToken = vi.fn(async (audience: string) => `tok-${audience}`)
    const idToken = cachedIdTokens(fetchToken, () => 0)

    expect(await idToken('a')).toBe('tok-a')
    expect(await idToken('b')).toBe('tok-b')
    expect(fetchToken).toHaveBeenCalledTimes(2)
  })

  it('does not keep a failed fetch', async () => {
    const fetchToken = vi
      .fn<(audience: string) => Promise<string>>()
      .mockRejectedValueOnce(new Error('metadata server down'))
      .mockResolvedValueOnce('tok')
    const idToken = cachedIdTokens(fetchToken, () => 0)

    await expect(idToken('aud')).rejects.toThrow('metadata server down')
    expect(await idToken('aud')).toBe('tok')
  })
})
