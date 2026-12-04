import { describe, expect, it } from 'vitest'
import { accessLine } from './access'

const IAP_EMAIL = 'accounts.google.com:taro@example.com'

describe('accessLine', () => {
  it('names who opened which page, from IAP’s email header', () => {
    expect(accessLine('GET', '/faqs', IAP_EMAIL)).toBe('access taro@example.com GET /faqs')
  })

  it('logs the app’s own API calls too', () => {
    expect(accessLine('GET', '/api/faqs', IAP_EMAIL)).toBe('access taro@example.com GET /api/faqs')
  })

  it('leaves out the query, which can hold what was searched', () => {
    expect(accessLine('GET', '/api/faqs?q=給与&page=2', IAP_EMAIL)).toBe(
      'access taro@example.com GET /api/faqs',
    )
  })

  it('skips the static files', () => {
    expect(accessLine('GET', '/_nuxt/entry.js', IAP_EMAIL)).toBeUndefined()
    expect(accessLine('GET', '/favicon.ico', IAP_EMAIL)).toBeUndefined()
  })

  it('logs nothing without IAP (locally)', () => {
    expect(accessLine('GET', '/faqs', undefined)).toBeUndefined()
    expect(accessLine('GET', '/faqs', '')).toBeUndefined()
  })

  it('keeps an email header without IAP’s prefix as it is', () => {
    expect(accessLine('GET', '/faqs', 'taro@example.com')).toBe('access taro@example.com GET /faqs')
  })
})
