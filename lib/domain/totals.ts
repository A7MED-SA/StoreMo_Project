import type { CartItem } from '@/lib/types'

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function cartSubtotal(items: Pick<CartItem, 'unit_price' | 'quantity'>[]): number {
  return round2(items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0))
}

export function orderTotal(subtotal: number, shipping: number): number {
  return round2(subtotal + shipping)
}
