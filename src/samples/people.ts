// Sample people for the users screen and the signed-in card until sign-in exists: fictional.
export type Role = 'admin' | 'moderator' | 'reviewer' | 'viewer'

export const ROLE_LABELS: Record<Role, string> = {
  admin: '管理者',
  moderator: 'モデレーター',
  reviewer: 'レビュー担当',
  viewer: '閲覧者',
}

// Each role adds to the one below it.
export const ROLE_RIGHTS: Record<Role, string> = {
  admin: 'モデレーターのできることに加え、モデレーターと管理者の管理、システム設定。',
  moderator: 'レビュー担当のできることに加え、質問した人の確認、社内文書の管理、レビュー担当と閲覧者の追加・削除。',
  reviewer: '閲覧者のできることに加え、自分の部門の FAQ の作成・編集・公開・廃止。',
  viewer: '利用状況と会話ログを見ます。変更はできません。',
}

export interface Person {
  name: string
  email: string
  role: Role
  departments: string[]
  active: boolean
}

export const SAMPLE_ME: Person = {
  name: 'サンプル 管理者',
  email: 'sample.admin@example.com',
  role: 'admin',
  departments: ['法務部', '人事部 給与労務G'],
  active: true,
}

export const SAMPLE_PEOPLE: Person[] = [
  SAMPLE_ME,
  { name: 'サンプル モデレーター', email: 'sample.moderator@example.com', role: 'moderator', departments: ['財務経理部 国内経理G'], active: true },
  { name: 'サンプル レビュー担当 A', email: 'sample.reviewer-a@example.com', role: 'reviewer', departments: ['人事部 企画G', '人事部 組織開発G'], active: true },
  { name: 'サンプル レビュー担当 B', email: 'sample.reviewer-b@example.com', role: 'reviewer', departments: ['販売管理部'], active: true },
  { name: 'サンプル 閲覧者', email: 'sample.viewer@example.com', role: 'viewer', departments: ['経営企画部'], active: false },
]
