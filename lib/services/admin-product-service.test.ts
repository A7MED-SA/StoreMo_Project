import { describe, expect, it } from 'vitest'
import { mapProductError } from './admin-product-service'

describe('mapProductError', () => {
  it('explains a duplicate slug', () => {
    expect(mapProductError({ code: '23505', message: 'duplicate' })).toContain('slug')
  })

  it('falls back to the original message', () => {
    expect(mapProductError({ code: 'XX000', message: 'boom' })).toBe('boom')
  })
})
