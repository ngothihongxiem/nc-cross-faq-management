import { describe, expect, it } from 'vitest'
import { missingSettings } from './settings'

const SET = {
  NUXT_BACKEND_URL: 'https://backend.run.app',
  NUXT_BACKEND_AUDIENCE: 'client-id',
}

describe('missingSettings', () => {
  it('asks nothing locally', () => {
    expect(missingSettings({})).toBeUndefined()
  })

  it('is satisfied on Cloud Run with both settings', () => {
    expect(missingSettings({ K_SERVICE: 'm', ...SET })).toBeUndefined()
  })

  it('names what Cloud Run is missing and where the file is read from', () => {
    const message = missingSettings({ K_SERVICE: 'm', NUXT_BACKEND_URL: SET.NUXT_BACKEND_URL })

    expect(message).toContain('NUXT_BACKEND_AUDIENCE')
    expect(message).not.toContain('NUXT_BACKEND_URL,')
    expect(message).toContain('/opt/neo/cross-faq/secrets/env')
  })

  it('counts an empty setting as missing', () => {
    const message = missingSettings({ K_SERVICE: 'm', NUXT_BACKEND_URL: ' ', NUXT_BACKEND_AUDIENCE: 'c' })

    expect(message).toContain('NUXT_BACKEND_URL')
  })

  it('names DOTENV_PATH when it is the file in use', () => {
    expect(missingSettings({ K_SERVICE: 'm', DOTENV_PATH: '/x/y' })).toContain('/x/y')
  })
})
