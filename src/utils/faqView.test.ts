import { describe, expect, it } from 'vitest'
import { categoryOptions, comparePair, formatDate, formatDateTime, pageCount, rangeText, stateLabel } from './faqView'

describe('stateLabel', () => {
  it('names each state in Japanese', () => {
    expect([stateLabel('published'), stateLabel('draft'), stateLabel('retired')]).toEqual(['公開', '下書き', '廃止'])
  })
})

describe('formatDateTime', () => {
  it('shows the time in Tokyo', () => {
    expect(formatDateTime('2026-11-14T01:30:00Z')).toBe('2026/11/14 10:30')
  })

  it('moves to the next day after 15:00 UTC', () => {
    expect(formatDateTime('2026-12-31T15:00:00+00:00')).toBe('2027/01/01 00:00')
  })
})

describe('pageCount', () => {
  it('is at least one page', () => {
    expect([pageCount(0, 50), pageCount(50, 50), pageCount(51, 50)]).toEqual([1, 1, 2])
  })
})

describe('categoryOptions', () => {
  const departments = [
    { code: 'legal', name: '法務部', categories: ['商標', '契約'] },
    { code: 'payroll', name: '給与・勤怠', categories: ['勤怠'] },
  ]

  it("offers the chosen department's categories", () => {
    expect(categoryOptions(departments, 'legal', '')).toEqual([
      { value: '商標', label: '商標' },
      { value: '契約', label: '契約' },
    ])
  })

  it('shows a chosen category that is not in the department, so the filter is never hidden', () => {
    expect(categoryOptions(departments, 'legal', '勤怠')[0]).toEqual({
      value: '勤怠',
      label: '勤怠（この部署にはありません）',
    })
  })

  it('keeps the chosen category while the departments are not loaded', () => {
    expect(categoryOptions([], 'legal', '勤怠')).toEqual([{ value: '勤怠', label: '勤怠' }])
  })
})

describe('formatDate', () => {
  it('shows the day in Tokyo', () => {
    expect(formatDate('2026-11-14T01:30:00Z')).toBe('2026/11/14')
    expect(formatDate('2026-12-31T15:00:00+00:00')).toBe('2027/01/01')
  })
})

describe('rangeText', () => {
  it('says which rows the page shows', () => {
    expect(rangeText(666, 1, 50)).toBe('666 件中 1–50 件を表示')
    expect(rangeText(666, 14, 50)).toBe('666 件中 651–666 件を表示')
  })

  it('gives only the total on a page past the end or for no rows', () => {
    expect(rangeText(666, 20, 50)).toBe('666 件')
    expect(rangeText(0, 1, 50)).toBe('0 件')
  })
})

describe('comparePair', () => {
  const v = (version: number) => ({ version })

  it('pairs an older version with the current one', () => {
    expect(comparePair([v(3), v(2), v(1)], 3, 1)).toEqual({ older: v(1), latest: v(3) })
  })

  it('has nothing to compare for the current version or an unknown one', () => {
    expect(comparePair([v(1)], 1, 1)).toBeNull()
    expect(comparePair([v(2), v(1)], 2, 5)).toBeNull()
  })
})
