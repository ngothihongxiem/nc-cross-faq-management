import { describe, expect, it } from 'vitest'
import { faqLink, listLink, listScrollStep, withinWorkspace } from './workspace'

describe('faqLink', () => {
  it('opens the FAQ with the list’s filters and page', () => {
    expect(faqLink('KOYOU-18', { q: '入社', department: 'hr-payroll-labor', page: 2 })).toEqual({
      path: '/faqs/KOYOU-18',
      query: { q: '入社', department: 'hr-payroll-labor', page: '2' },
    })
  })

  it('encodes the ID', () => {
    expect(faqLink('A/B 1', { page: 1 })).toEqual({ path: '/faqs/A%2FB%201', query: {} })
  })
})

describe('listLink', () => {
  it('goes back to the list with its filters and page', () => {
    expect(listLink({ state: 'draft', page: 3 })).toEqual({ path: '/faqs', query: { state: 'draft', page: '3' } })
  })
})

describe('withinWorkspace', () => {
  it('is true between the list and its FAQs', () => {
    expect(withinWorkspace('/faqs/KOYOU-18', '/faqs')).toBe(true)
    expect(withinWorkspace('/faqs', '/faqs/KOYOU-18')).toBe(true)
    expect(withinWorkspace('/faqs/A', '/faqs/B')).toBe(true)
  })

  it('is false from another screen or a look-alike path', () => {
    expect(withinWorkspace('/faqs', '/users')).toBe(false)
    expect(withinWorkspace('/faqsx', '/faqs')).toBe(false)
  })
})

describe('listScrollStep', () => {
  it('saves the list position when an FAQ opens from the list', () => {
    expect(listScrollStep(undefined, 'KOYOU-18')).toBe('save')
  })

  it('restores it when the list comes back', () => {
    expect(listScrollStep('KOYOU-18', undefined)).toBe('restore')
  })

  it('does nothing between two FAQs or on the list itself', () => {
    expect(listScrollStep('A', 'B')).toBeNull()
    expect(listScrollStep(undefined, undefined)).toBeNull()
  })
})
