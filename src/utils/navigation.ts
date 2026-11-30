// The side menu, in sections. Each item stays marked on the pages under it (a FAQ under /faqs).
// `sample`: the screen shows fictional data until its backend exists.
export interface NavItem {
  to: string
  label: string
  icon: 'faq' | 'conversations' | 'dashboard' | 'users'
  sample?: true
}

export interface NavSection {
  label: string
  items: readonly NavItem[]
}

export const NAV_SECTIONS: readonly NavSection[] = [
  {
    label: '運用',
    items: [
      { to: '/faqs', label: 'FAQ 管理', icon: 'faq' },
      { to: '/conversations', label: '会話ログ', icon: 'conversations', sample: true },
      { to: '/dashboard', label: 'ダッシュボード', icon: 'dashboard', sample: true },
    ],
  },
  { label: '管理', items: [{ to: '/users', label: 'ユーザー管理', icon: 'users', sample: true }] },
]

export function isActive(to: string, path: string): boolean {
  return path === to || path.startsWith(`${to}/`)
}
