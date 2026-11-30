import { describe, expect, it } from 'vitest'
import { type DailyStat, SAMPLE_DAYS, SAMPLE_DISLIKED, barHeights, dailyTotals, periodStats } from './dashboard'

const day = (date: string, faq: number, clarify: number, declined: number, chat: number, up: number, down: number, avgMs: number): DailyStat => ({
  date,
  faq,
  clarify,
  declined,
  chat,
  up,
  down,
  avgMs,
})

describe('periodStats', () => {
  const days = [day('11/26', 10, 0, 0, 0, 0, 0, 9999), day('11/27', 6, 2, 1, 1, 3, 1, 1000), day('11/28', 9, 1, 0, 0, 6, 0, 2000)]

  it('sums the last n days and gives the shares as percentages', () => {
    const stats = periodStats(days, 2)

    expect(stats.questions).toBe(20)
    expect(stats.faqShare).toBe(75)
    expect(stats.upRate).toBe(90)
    // Weighted by the day's questions: (10 × 1000 + 10 × 2000) / 20.
    expect(stats.avgMs).toBe(1500)
    expect(stats.routes.map((r) => [r.label, r.share])).toEqual([
      ['FAQ', 75],
      ['確認質問', 15],
      ['回答保留', 5],
      ['雑談', 5],
    ])
  })

  it('is all zero for no questions', () => {
    const stats = periodStats([day('11/28', 0, 0, 0, 0, 0, 0, 0)], 7)

    expect([stats.questions, stats.faqShare, stats.upRate, stats.avgMs]).toEqual([0, 0, 0, 0])
    expect(stats.routes.every((r) => r.share === 0)).toBe(true)
  })

  it('uses only the last 7 of the sample’s 30 days', () => {
    const last7 = SAMPLE_DAYS.slice(-7)
    const total = last7.reduce((n, d) => n + d.faq + d.clarify + d.declined + d.chat, 0)

    expect(SAMPLE_DAYS).toHaveLength(30)
    expect(periodStats(SAMPLE_DAYS, 7).questions).toBe(total)
  })
})

describe('SAMPLE_DAYS', () => {
  it('never has a negative count, nor more ratings than questions', () => {
    for (const d of SAMPLE_DAYS) {
      const total = d.faq + d.clarify + d.declined + d.chat
      expect(Math.min(d.faq, d.clarify, d.declined, d.chat, d.up, d.down), d.date).toBeGreaterThanOrEqual(0)
      expect(d.up + d.down, d.date).toBeLessThanOrEqual(total)
    }
  })

  // The headline KPI rises as FAQs are added, so the two periods differ.
  it('answers more from FAQs in the last 7 days than over 30', () => {
    expect(periodStats(SAMPLE_DAYS, 7).faqShare).toBeGreaterThan(periodStats(SAMPLE_DAYS, 30).faqShare)
  })

  it('names only sample FAQs among the most 👎', () => {
    expect(SAMPLE_DISLIKED.every((f) => f.faq.startsWith('SAMPLE-'))).toBe(true)
  })
})

describe('dailyTotals', () => {
  it("gives each day's questions, for the chart's labels", () => {
    expect(dailyTotals([day('11/27', 6, 2, 1, 1, 3, 1, 1000), day('11/28', 9, 1, 0, 0, 6, 0, 2000)])).toEqual([
      { date: '11/27', total: 10 },
      { date: '11/28', total: 10 },
    ])
  })
})

describe('barHeights', () => {
  it('gives each value as a percentage of the largest', () => {
    expect(barHeights([50, 100, 0])).toEqual([50, 100, 0])
  })

  it('is all zero when every value is zero', () => {
    expect(barHeights([0, 0])).toEqual([0, 0])
  })
})
