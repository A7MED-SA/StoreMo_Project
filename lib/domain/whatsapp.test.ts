import { describe, it, expect } from 'vitest'
import { buildOrderWhatsAppMessage, waLink } from './whatsapp'

const order = {
  order_number: 'SM-00001',
  customer_name: 'أحمد',
  governorate: 'القاهرة',
  address: 'شارع النيل',
  payment_method: 'COD' as const,
  total: 280,
  items: [{ product_name: 'تيشيرت', color: 'أسود', size: 'M', quantity: 2, unit_price: 100 }],
}

describe('buildOrderWhatsAppMessage', () => {
  it('includes order number, item and total', () => {
    const msg = buildOrderWhatsAppMessage(order)
    expect(msg).toContain('SM-00001')
    expect(msg).toContain('تيشيرت')
    expect(msg).toContain('× 2')
    expect(msg).toContain('280')
    expect(msg).toContain('عند الاستلام')
  })

  it('labels vodafone cash payments', () => {
    const msg = buildOrderWhatsAppMessage({ ...order, payment_method: 'VODAFONE_CASH' })
    expect(msg).toContain('فودافون كاش')
  })
})

describe('waLink', () => {
  it('normalizes the phone and encodes the message', () => {
    const link = waLink('+20 100-000-0000', 'مرحبا بكم')
    expect(link.startsWith('https://wa.me/201000000000?text=')).toBe(true)
    expect(link).toContain(encodeURIComponent('مرحبا بكم'))
  })
})
