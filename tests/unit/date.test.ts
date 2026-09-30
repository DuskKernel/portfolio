import { describe, expect, it } from 'bun:test'
import { formatDate } from '../../shared/utils/date'

describe('formatDate', () => {
  it('formats date-only values in a fixed timezone', () => {
    expect(formatDate('2026-01-01', 'en-US')).toBe('Jan 1, 2026')
  })

  it('returns invalid values unchanged', () => {
    expect(formatDate('not-a-date', 'en')).toBe('not-a-date')
  })
})
