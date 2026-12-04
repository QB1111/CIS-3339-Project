import { describe, it, expect } from 'vitest'
import { formatDate } from '../src/utils/formatDate'

describe('formatDate', () => {
  it('formats a standard date', () => {
    expect(formatDate('2026-12-03')).toBe('12/03/2026')
  })

  it('pads single-digit months and days', () => {
    expect(formatDate('2026-01-05')).toBe('01/05/2026')
  })

  it('uses UTC consistently', () => {
    expect(formatDate('2026-01-01T01:00:00Z'))
      .toBe('01/01/2026')
  })

  it('supports leap days', () => {
    expect(formatDate('2024-02-29')).toBe('02/29/2024')
  })
})
