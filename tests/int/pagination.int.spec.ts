import { describe, expect, it } from 'vitest'
import { getPaginationItems, parsePageNumber } from '@/utilities/pagination'

describe('content pagination', () => {
  it('uses page one for missing or invalid page values', () => {
    expect(parsePageNumber(undefined)).toBe(1)
    expect(parsePageNumber('0')).toBe(1)
    expect(parsePageNumber('-2')).toBe(1)
    expect(parsePageNumber('2.5')).toBe(1)
    expect(parsePageNumber('invalid')).toBe(1)
    expect(parsePageNumber('9007199254740992')).toBe(1)
  })

  it('parses valid page query values', () => {
    expect(parsePageNumber('3')).toBe(3)
    expect(parsePageNumber(['4', '5'])).toBe(4)
  })

  it('shows all page numbers for short result sets', () => {
    expect(getPaginationItems(2, 4)).toEqual([1, 2, 3, 4])
  })

  it('keeps the first, current and last pages visible for long result sets', () => {
    expect(getPaginationItems(5, 12)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 12])
  })
})
