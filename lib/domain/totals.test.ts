import { describe, it, expect } from 'vitest'
import { cartSubtotal, orderTotal } from './totals'
import type { CartItem } from '@/lib/types'

const item = (price: number, qty: number) => ({ unit_price: price, quantity: qty }) as CartItem

describe('cartSubtotal', () => {
  it('sums unit price * quantity', () => {
    expect(cartSubtotal([item(100, 2), item(50, 1)])).toBe(250)
  })

  it('returns 0 for an empty cart', () => {
    expect(cartSubtotal([])).toBe(0)
  })

  it('rounds to 2 decimals', () => {
    expect(cartSubtotal([item(99.99, 3)])).toBe(299.97)
  })
})

describe('orderTotal', () => {
  it('adds shipping to subtotal', () => {
    expect(orderTotal(250, 30)).toBe(280)
  })

  it('treats zero shipping as free', () => {
    expect(orderTotal(250, 0)).toBe(250)
  })
})
