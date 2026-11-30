// Sample turns for the conversation log until its backend exists: fixed and fictional.
export type Route = 'faq' | 'clarify' | 'declined' | 'chat'

export const ROUTE_LABELS: Record<Route, string> = { faq: 'FAQ', clarify: '確認質問', declined: '回答保留', chat: '雑談' }

export interface Turn {
  id: string
  at: string
  question: string
  query: string
  route: Route
  faq?: string
  rating?: 'up' | 'down'
  ms: number
  answer: string
  candidates: { faq: string; score: number }[]
}

export const SAMPLE_TURNS: Turn[] = [
  {
    id: 't8',
    at: '2026-11-28T06:42:00Z',
    question: '有給休暇の申請方法を教えてください',
    query: '有給休暇 申請 方法',
    route: 'faq',
    faq: 'SAMPLE-01',
    rating: 'up',
    ms: 820,
    answer: '勤怠システムの「休暇申請」から申請し、上長の承認を受けてください。',
    candidates: [
      { faq: 'SAMPLE-01', score: 0.94 },
      { faq: 'SAMPLE-03', score: 0.61 },
    ],
  },
  {
    id: 't7',
    at: '2026-11-28T05:15:00Z',
    question: '海外出張の立替費用はどう精算する？',
    query: '海外出張 立替 精算',
    route: 'declined',
    rating: 'down',
    ms: 1540,
    answer: '該当する回答が見つかりませんでした。担当部署へお問い合わせください。',
    candidates: [{ faq: 'SAMPLE-14', score: 0.43 }],
  },
  {
    id: 't6',
    at: '2026-11-28T04:03:00Z',
    question: '申請はどこからできますか？',
    query: '申請',
    route: 'clarify',
    ms: 1130,
    answer: '休暇の申請と経費の精算のどちらについてですか？',
    candidates: [
      { faq: 'SAMPLE-01', score: 0.71 },
      { faq: 'SAMPLE-14', score: 0.68 },
    ],
  },
  {
    id: 't5',
    at: '2026-11-28T02:51:00Z',
    question: '交通費の精算締切はいつですか？',
    query: '交通費 精算 締切',
    route: 'faq',
    faq: 'SAMPLE-14',
    rating: 'down',
    ms: 910,
    answer: '毎月5営業日までに、経費システムから申請してください。',
    candidates: [{ faq: 'SAMPLE-14', score: 0.9 }],
  },
  {
    id: 't4',
    at: '2026-11-27T09:20:00Z',
    question: 'ありがとうございます',
    query: 'ありがとうございます',
    route: 'chat',
    ms: 640,
    answer: 'どういたしまして。ほかにご質問があればどうぞ。',
    candidates: [],
  },
  {
    id: 't3',
    at: '2026-11-27T07:08:00Z',
    question: '多要素認証の端末を変更したい',
    query: '多要素認証 端末 変更',
    route: 'faq',
    faq: 'SAMPLE-07',
    ms: 1020,
    answer: 'アカウント設定の「セキュリティ」から、新しい端末を登録してください。',
    candidates: [{ faq: 'SAMPLE-07', score: 0.88 }],
  },
  {
    id: 't2',
    at: '2026-11-27T03:37:00Z',
    question: '社用車の予約はどこからできますか？',
    query: '社用車 予約',
    route: 'declined',
    ms: 1380,
    answer: '該当する回答が見つかりませんでした。担当部署へお問い合わせください。',
    candidates: [],
  },
  {
    id: 't1',
    at: '2026-11-27T01:12:00Z',
    question: '請求書の提出先を教えてください',
    query: '請求書 提出先',
    route: 'faq',
    faq: 'SAMPLE-22',
    rating: 'up',
    ms: 870,
    answer: '経理の共有フォルダに PDF で提出してください。',
    candidates: [{ faq: 'SAMPLE-22', score: 0.92 }],
  },
]

export interface TurnFilter {
  route?: Route
  rating?: 'up' | 'down' | 'none'
}

export function filterTurns(turns: Turn[], filter: TurnFilter): Turn[] {
  return turns.filter(
    (t) =>
      (!filter.route || t.route === filter.route) &&
      (!filter.rating || (filter.rating === 'none' ? !t.rating : t.rating === filter.rating)),
  )
}
