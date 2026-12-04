import { missingSettings } from '../utils/settings'

// Stop at start rather than serve every FAQ screen a 503 from a backend at localhost.
export default defineNitroPlugin(() => {
  const message = missingSettings(process.env)
  if (message) {
    console.error(message)
    process.exit(1)
  }
})
