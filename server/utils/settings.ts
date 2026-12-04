// The settings file the image reads when DOTENV_PATH is unset (the Dockerfile's CMD).
export const DEFAULT_SETTINGS_FILE = '/opt/neo/cross-faq/secrets/env'

const REQUIRED = ['NUXT_BACKEND_URL', 'NUXT_BACKEND_AUDIENCE']

// On Cloud Run (K_SERVICE) the app needs its settings; locally the defaults do. The message names
// what is missing and where it was looked for, never a value.
export function missingSettings(env: Record<string, string | undefined>): string | undefined {
  if (!env.K_SERVICE) return undefined
  const missing = REQUIRED.filter((name) => !env[name]?.trim())
  if (missing.length === 0) return undefined
  const file = env.DOTENV_PATH || DEFAULT_SETTINGS_FILE
  return `${missing.join(', ')} not set: put it in ${file} (KEY=value lines) or on the service`
}
