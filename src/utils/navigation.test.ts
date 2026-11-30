import { describe, expect, it } from 'vitest'
import { NAV_SECTIONS, isActive } from './navigation'

describe('NAV_SECTIONS', () => {
  it('lists 運用 with FAQ 管理, 会話ログ and ダッシュボード, then 管理 with ユーザー管理', () => {
    expect(NAV_SECTIONS.map((s) => [s.label, s.items.map((i) => i.label)])).toEqual([
      ['運用', ['FAQ 管理', '会話ログ', 'ダッシュボード']],
      ['管理', ['ユーザー管理']],
    ])
    expect(NAV_SECTIONS.map((s) => s.items.map((i) => i.to))).toEqual([['/faqs', '/conversations', '/dashboard'], ['/users']])
  })

  it('marks every screen but FAQ 管理 as a sample', () => {
    const items = NAV_SECTIONS.flatMap((s) => s.items)
    expect(items.filter((i) => i.sample).map((i) => i.label)).toEqual(['会話ログ', 'ダッシュボード', 'ユーザー管理'])
  })
})

describe('isActive', () => {
  it('marks the item on its own page', () => {
    expect(isActive('/faqs', '/faqs')).toBe(true)
    expect(isActive('/faqs', '/faqs/')).toBe(true)
  })

  it('marks the item on a page under it', () => {
    expect(isActive('/faqs', '/faqs/KOYOU-18')).toBe(true)
  })

  it('never marks it on a look-alike path', () => {
    expect(isActive('/faqs', '/faqsx')).toBe(false)
  })

  it('never marks it on another item', () => {
    expect(isActive('/faqs', '/users')).toBe(false)
  })
})
