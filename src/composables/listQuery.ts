import { type Ref, readonly, shallowRef, watch } from 'vue'
import { type ListQuery, toRouteQuery } from '#shared/utils/listQuery'

// The list's query, replaced only when its content changes: opening or closing an FAQ gives the
// route a new query object, but the same list, which is then not fetched again.
export function useListQuery(source: () => ListQuery): Readonly<Ref<Record<string, string>>> {
  const query = shallowRef(toRouteQuery(source()))
  watch(
    () => JSON.stringify(toRouteQuery(source())),
    () => {
      query.value = toRouteQuery(source())
    },
    { flush: 'sync' },
  )
  return readonly(query)
}
