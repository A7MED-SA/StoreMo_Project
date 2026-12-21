import { describe, expect, it } from 'vitest'
import { mapCategoryError } from './category-service'

describe('mapCategoryError', () => {
  it('explains a foreign-key block on delete', () => {
    expect(mapCategoryError({ code: '23503', message: 'violates fk' })).toContain('منتجات')
  })

  it('explains a duplicate slug', () => {
    expect(mapCategoryError({ code: '23505', message: 'duplicate' })).toContain('slug')
  })

  it('falls back to the original message', () => {
    expect(mapCategoryError({ code: 'XX000', message: 'boom' })).toBe('boom')
  })
})
