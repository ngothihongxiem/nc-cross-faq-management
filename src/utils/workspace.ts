import { type ListQuery, toRouteQuery } from '#shared/utils/listQuery'
import { isActive } from '~/utils/navigation'

// The FAQ workspace: the list and the open FAQ share the URL's filters and page, so opening and
// closing an FAQ never loses them.
export interface WorkspaceLink {
  path: string
  query: Record<string, string>
}

export function faqLink(id: string, query: ListQuery): WorkspaceLink {
  return { path: `/faqs/${encodeURIComponent(id)}`, query: toRouteQuery(query) }
}

export function listLink(query: ListQuery): WorkspaceLink {
  return { path: '/faqs', query: toRouteQuery(query) }
}

// Where an open FAQ takes the list's place (narrow screens), the list's position is saved when an
// FAQ opens from it and restored when the list comes back.
export function listScrollStep(fromId: string | undefined, toId: string | undefined): 'save' | 'restore' | null {
  if (!fromId && toId) return 'save'
  if (fromId && !toId) return 'restore'
  return null
}

// Moving between the list and its FAQs keeps the scroll position.
export function withinWorkspace(toPath: string, fromPath: string): boolean {
  return isActive('/faqs', toPath) && isActive('/faqs', fromPath)
}
