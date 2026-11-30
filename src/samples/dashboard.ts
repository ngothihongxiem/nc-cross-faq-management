// Sample data for the dashboard until its backend exists: fixed and fictional.
export interface DailyStat {
  date: string
  faq: number
  clarify: number
  declined: number
  chat: number
  up: number
  down: number
  avgMs: number
}

export const ROUTES = [
  { key: 'faq', label: 'FAQ' },
  { key: 'clarify', label: '確認質問' },
  { key: 'declined', label: '回答保留' },
  { key: 'chat', label: '雑談' },
] as const

export type RouteKey = (typeof ROUTES)[number]['key']

const START = Date.UTC(2026, 9, 30)

// 30 days, oldest first; fewer questions at weekends, and slowly more answered from FAQs.
export const SAMPLE_DAYS: DailyStat[] = Array.from({ length: 30 }, (_, i) => {
  const day = new Date(START + i * 86_400_000)
  const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6
  const total = weekend ? 18 + (i % 5) * 3 : 150 + ((i * 37) % 70) + i
  const faq = Math.round(total * (0.62 + i * 0.003 + (i % 7) * 0.005))
  const clarify = Math.round(total * 0.12)
  const declined = Math.round(total * 0.09)
  const rated = Math.round(total * 0.3)
  const down = Math.round(rated * 0.09 + (i % 3))
  return {
    date: `${day.getUTCMonth() + 1}/${day.getUTCDate()}`,
    faq,
    clarify,
    declined,
    chat: total - faq - clarify - declined,
    up: rated - down,
    down,
    avgMs: 1400 + ((i * 53) % 600),
  }
})

export const SAMPLE_UNANSWERED = [
  { question: '海外出張の立替費用はどう精算する？', count: 12 },
  { question: '社用車の予約はどこからできますか？', count: 8 },
  { question: '慶弔休暇は何日取れますか？', count: 6 },
  { question: '名刺の追加発注の方法を知りたい', count: 5 },
  { question: '在宅勤務の通信費は補助されますか？', count: 4 },
]

export const SAMPLE_DISLIKED = [
  { faq: 'SAMPLE-14', question: '交通費の精算締切はいつですか？', down: 7 },
  { faq: 'SAMPLE-07', question: '多要素認証の端末を変更するには？', down: 4 },
  { faq: 'SAMPLE-22', question: '請求書の提出先を教えてください', down: 3 },
]

const total = (d: DailyStat) => d.faq + d.clarify + d.declined + d.chat

export function dailyTotals(days: DailyStat[]): { date: string; total: number }[] {
  return days.map((d) => ({ date: d.date, total: total(d) }))
}
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0)

export interface PeriodStats {
  questions: number
  faqShare: number
  upRate: number
  avgMs: number
  routes: { key: RouteKey; label: string; share: number }[]
}

// The last n days: totals, and shares as percentages with one decimal.
export function periodStats(days: DailyStat[], n: number): PeriodStats {
  const period = days.slice(-n)
  const questions = period.reduce((sum, d) => sum + total(d), 0)
  const sumOf = (key: RouteKey | 'up' | 'down') => period.reduce((sum, d) => sum + d[key], 0)
  const up = sumOf('up')
  const rated = up + sumOf('down')
  const weightedMs = period.reduce((sum, d) => sum + d.avgMs * total(d), 0)
  return {
    questions,
    faqShare: percent(sumOf('faq'), questions),
    upRate: percent(up, rated),
    avgMs: questions ? Math.round(weightedMs / questions) : 0,
    routes: ROUTES.map((r) => ({ ...r, share: percent(sumOf(r.key), questions) })),
  }
}

// Bar heights as a percentage of the largest value.
export function barHeights(values: number[]): number[] {
  const max = Math.max(0, ...values)
  return values.map((v) => (max ? Math.round((v / max) * 100) : 0))
}
