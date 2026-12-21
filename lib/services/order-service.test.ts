import { describe, it, expect } from 'vitest'
import { mapOrderError } from './order-service'

describe('mapOrderError', () => {
  it('maps out of stock', () => {
    expect(mapOrderError('OUT_OF_STOCK')).toContain('خلصت')
  })

  it('maps unsupported governorate', () => {
    expect(mapOrderError('UNSUPPORTED_GOVERNORATE')).toContain('الشحن')
  })

  it('maps missing payment proof', () => {
    expect(mapOrderError('MISSING_PAYMENT_PROOF')).toContain('إثبات')
  })

  it('falls back to a generic message', () => {
    expect(mapOrderError('SOMETHING_ELSE')).toContain('حاول تاني')
  })
})
