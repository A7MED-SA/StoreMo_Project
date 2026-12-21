import { describe, expect, it } from 'vitest'
import { normalizeCategorySlug } from './category-slug'

describe('normalizeCategorySlug', () => {
  it('lowercases and turns spaces into dashes', () => {
    expect(normalizeCategorySlug('Men Shoes')).toBe('men-shoes')
  })

  it('collapses repeated separators and trims them', () => {
    expect(normalizeCategorySlug('  --Kids & Baby--  ')).toBe('kids-baby')
  })

  it('keeps digits', () => {
    expect(normalizeCategorySlug('T-Shirts 2026')).toBe('t-shirts-2026')
  })

  it('returns empty when there are no latin letters or digits', () => {
    expect(normalizeCategorySlug('ملابس')).toBe('')
  })
})
