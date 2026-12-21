import { describe, expect, it } from 'vitest'
import { normalizeSlug } from './slug'

describe('normalizeSlug', () => {
  it('lowercases and turns spaces into dashes', () => {
    expect(normalizeSlug('Men Shoes')).toBe('men-shoes')
  })

  it('collapses repeated separators and trims them', () => {
    expect(normalizeSlug('  --Kids & Baby--  ')).toBe('kids-baby')
  })

  it('keeps digits', () => {
    expect(normalizeSlug('T-Shirts 2026')).toBe('t-shirts-2026')
  })

  it('returns empty when there are no latin letters or digits', () => {
    expect(normalizeSlug('ملابس')).toBe('')
  })
})
