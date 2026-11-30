import { describe, expect, it } from 'vitest'
import { ROUTE_LABELS, SAMPLE_TURNS, type Turn, filterTurns } from './conversations'

const turn = (id: string, route: Turn['route'], rating?: Turn['rating']): Turn => ({
  id,
  at: '2026-11-28T01:00:00Z',
  question: 'q',
  query: 'q',
  route,
  rating,
  ms: 1000,
  answer: 'a',
  candidates: [],
})

describe('filterTurns', () => {
  const turns = [turn('a', 'faq', 'up'), turn('b', 'faq'), turn('c', 'declined', 'down'), turn('d', 'clarify')]

  it('keeps every turn with no filter', () => {
    expect(filterTurns(turns, {}).map((t) => t.id)).toEqual(['a', 'b', 'c', 'd'])
  })

  it('filters by route, by rating, by no rating, and by both', () => {
    expect(filterTurns(turns, { route: 'faq' }).map((t) => t.id)).toEqual(['a', 'b'])
    expect(filterTurns(turns, { rating: 'down' }).map((t) => t.id)).toEqual(['c'])
    expect(filterTurns(turns, { rating: 'none' }).map((t) => t.id)).toEqual(['b', 'd'])
    expect(filterTurns(turns, { route: 'faq', rating: 'none' }).map((t) => t.id)).toEqual(['b'])
  })
})

describe('SAMPLE_TURNS', () => {
  it('uses only the known routes, each with its label', () => {
    expect(Object.values(ROUTE_LABELS)).toEqual(['FAQ', '確認質問', '回答保留', '雑談'])
    expect(SAMPLE_TURNS.every((t) => t.route in ROUTE_LABELS)).toBe(true)
  })

  it('names only sample FAQs, never a real ID', () => {
    const ids = SAMPLE_TURNS.flatMap((t) => [t.faq, ...t.candidates.map((c) => c.faq)]).filter(Boolean)
    expect(ids.length).toBeGreaterThan(0)
    expect(ids.every((id) => id!.startsWith('SAMPLE-'))).toBe(true)
  })
})
