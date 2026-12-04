import { describe, expect, it } from 'vitest'
import { backendError, backendHost, statusOf } from './backendError'

describe('backendError', () => {
  it('passes on a 404 and a 503', () => {
    expect(backendError(404).statusCode).toBe(404)
    expect(backendError(503).statusCode).toBe(503)
  })

  it('turns a refused request into a 400', () => {
    expect(backendError(422).statusCode).toBe(400)
  })

  it('is a 503 when the backend cannot be reached', () => {
    expect(backendError(undefined)).toEqual({ statusCode: 503, statusMessage: 'Backend unreachable' })
  })

  it('is a 502 for anything else', () => {
    expect(backendError(500).statusCode).toBe(502)
  })
})

describe('statusOf', () => {
  it('reads the status of a failed fetch, if it got an answer', () => {
    expect(statusOf({ statusCode: 404 })).toBe(404)
    expect(statusOf({ statusCode: undefined })).toBeUndefined()
    expect(statusOf(new Error('ECONNREFUSED'))).toBeUndefined()
    expect(statusOf(null)).toBeUndefined()
  })
})

describe('backendHost', () => {
  it('names the host the app calls, never the path or query', () => {
    expect(backendHost('https://cross-faq-backend-dev-1.asia-northeast1.run.app/x?token=t')).toBe(
      'cross-faq-backend-dev-1.asia-northeast1.run.app',
    )
    expect(backendHost('http://localhost:8100')).toBe('localhost:8100')
  })

  it('says so when the URL is not one', () => {
    expect(backendHost('')).toBe('(not a URL)')
    expect(backendHost('backend')).toBe('(not a URL)')
  })
})
