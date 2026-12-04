import { IAP_EMAIL_HEADER, accessLine } from '../utils/access'

export default defineEventHandler((event) => {
  const line = accessLine(event.method, event.path, getRequestHeader(event, IAP_EMAIL_HEADER))
  if (line) console.info(line)
})
