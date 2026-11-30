import { shallowRef } from 'vue'
import { describe, expect, it } from 'vitest'
import type { ListQuery } from '#shared/utils/listQuery'
import { useListQuery } from './listQuery'

describe('useListQuery', () => {
  it('keeps the same query while only the open FAQ changes, so the list is not fetched again', () => {
    const route = shallowRef<ListQuery>({ department: 'sales-admin', page: 1 })
    const query = useListQuery(() => route.value)
    const first = query.value

    route.value = { department: 'sales-admin', page: 1 }

    expect(query.value).toBe(first)
  })

  it('follows a change to the filters or the page', () => {
    const route = shallowRef<ListQuery>({ department: 'sales-admin', page: 1 })
    const query = useListQuery(() => route.value)

    route.value = { department: 'sales-admin', page: 2 }

    expect(query.value).toEqual({ department: 'sales-admin', page: '2' })
  })
})
