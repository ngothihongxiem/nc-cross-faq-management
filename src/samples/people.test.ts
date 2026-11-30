import { describe, expect, it } from 'vitest'
import { ROLE_LABELS, ROLE_RIGHTS, SAMPLE_ME, SAMPLE_PEOPLE } from './people'

describe('sample people', () => {
  it('are visibly fictional', () => {
    for (const person of [SAMPLE_ME, ...SAMPLE_PEOPLE]) {
      expect(person.email).toMatch(/^sample\.[a-z.-]+@example\.com$/)
      expect(person.name.startsWith('サンプル')).toBe(true)
    }
  })

  it('each belong to at least one 部門', () => {
    expect([SAMPLE_ME, ...SAMPLE_PEOPLE].every((p) => p.departments.length > 0)).toBe(true)
  })
})

describe('roles', () => {
  it('have their Japanese names and what each may do', () => {
    expect(ROLE_LABELS).toEqual({ admin: '管理者', moderator: 'モデレーター', reviewer: 'レビュー担当', viewer: '閲覧者' })
    expect(Object.keys(ROLE_RIGHTS)).toEqual(['admin', 'moderator', 'reviewer', 'viewer'])
  })

  // As the roles table: each role adds to the one below it; reviewers only in their own 部門.
  it('state every right of each role', () => {
    expect(ROLE_RIGHTS.viewer).toContain('利用状況と会話ログ')
    for (const right of ['自分の部門', '作成', '編集', '公開', '廃止']) expect(ROLE_RIGHTS.reviewer).toContain(right)
    for (const right of ['質問した人', '社内文書', 'レビュー担当と閲覧者']) expect(ROLE_RIGHTS.moderator).toContain(right)
    for (const right of ['モデレーターと管理者', 'システム設定']) expect(ROLE_RIGHTS.admin).toContain(right)
  })
})
