import type { FaqState } from '#shared/utils/listQuery'

const STATE_LABELS: Record<FaqState, string> = { published: '公開', draft: '下書き', retired: '廃止' }

export function stateLabel(state: FaqState): string {
  return STATE_LABELS[state]
}

const TOKYO = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function tokyoParts(iso: string): Record<string, string> {
  return Object.fromEntries(TOKYO.formatToParts(new Date(iso)).map((p) => [p.type, p.value]))
}

// 「2026/11/14 10:30」, in Tokyo time wherever the server or the browser runs.
export function formatDateTime(iso: string): string {
  const part = tokyoParts(iso)
  return `${part.year}/${part.month}/${part.day} ${part.hour}:${part.minute}`
}

// 「2026/11/14」, the day in Tokyo.
export function formatDate(iso: string): string {
  const part = tokyoParts(iso)
  return `${part.year}/${part.month}/${part.day}`
}

export function pageCount(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage))
}

// 「666 件中 1–50 件を表示」, or the total alone when the page has no rows.
export function rangeText(total: number, page: number, perPage: number): string {
  const from = (page - 1) * perPage + 1
  if (total === 0 || from > total) return `${total} 件`
  return `${total} 件中 ${from}–${Math.min(page * perPage, total)} 件を表示`
}

// An older version beside the current one; nothing for the current one itself or an unknown one.
export function comparePair<V extends { version: number }>(
  versions: V[],
  current: number,
  chosen: number,
): { older: V; latest: V } | null {
  if (chosen === current) return null
  const older = versions.find((v) => v.version === chosen)
  const latest = versions.find((v) => v.version === current)
  return older && latest ? { older, latest } : null
}

export interface DepartmentOption {
  code: string
  name: string
  categories: string[]
}

export interface SelectOption {
  value: string
  label: string
}

// The category filter follows the chosen department (a name can repeat across departments). A
// category from the URL that the department lacks is still shown, so no filter is ever hidden.
export function categoryOptions(
  departments: DepartmentOption[],
  code: string | undefined,
  current: string,
): SelectOption[] {
  const department = departments.find((d) => d.code === code)
  if (!department) return current ? [{ value: current, label: current }] : []
  const options = department.categories.map((c) => ({ value: c, label: c }))
  if (current && !department.categories.includes(current)) {
    options.unshift({ value: current, label: `${current}（この部署にはありません）` })
  }
  return options
}
