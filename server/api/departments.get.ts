import type { components } from '../types/backend'
import { fromBackend } from '../utils/backend'

export default defineEventHandler((event) =>
  fromBackend<components['schemas']['DepartmentItem'][]>(
    event,
    '/admin/v1/departments',
  ),
)
