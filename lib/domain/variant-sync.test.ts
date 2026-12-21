import { describe, expect, it } from 'vitest'
import { planVariantSync } from './variant-sync'

describe('planVariantSync', () => {
  it('preserves the id of a matching color/size and updates its stock', () => {
    const plan = planVariantSync(
      [{ id: 'v1', color: 'أسود', size: 'M', stock: 3 }],
      [{ color: 'أسود', size: 'M', stock: 10 }],
    )
    expect(plan.toUpdate).toEqual([{ id: 'v1', stock: 10 }])
    expect(plan.toInsert).toEqual([])
    expect(plan.toDelete).toEqual([])
  })

  it('inserts new color/size combinations', () => {
    const plan = planVariantSync(
      [{ id: 'v1', color: 'أسود', size: 'M', stock: 3 }],
      [
        { color: 'أسود', size: 'M', stock: 3 },
        { color: 'أبيض', size: 'L', stock: 5 },
      ],
    )
    expect(plan.toInsert).toEqual([{ color: 'أبيض', size: 'L', stock: 5 }])
    expect(plan.toUpdate).toEqual([])
    expect(plan.toDelete).toEqual([])
  })

  it('deletes variants that are no longer in the desired list', () => {
    const plan = planVariantSync(
      [
        { id: 'v1', color: 'أسود', size: 'M', stock: 3 },
        { id: 'v2', color: 'أبيض', size: 'L', stock: 5 },
      ],
      [{ color: 'أسود', size: 'M', stock: 3 }],
    )
    expect(plan.toDelete).toEqual(['v2'])
    expect(plan.toInsert).toEqual([])
    expect(plan.toUpdate).toEqual([])
  })

  it('deletes everything when the desired list is empty', () => {
    const plan = planVariantSync([{ id: 'v1', color: 'أسود', size: 'M', stock: 3 }], [])
    expect(plan.toDelete).toEqual(['v1'])
    expect(plan.toInsert).toEqual([])
    expect(plan.toUpdate).toEqual([])
  })

  it('keeps the last stock value for duplicate desired entries', () => {
    const plan = planVariantSync(
      [],
      [
        { color: 'أسود', size: 'M', stock: 1 },
        { color: 'أسود', size: 'M', stock: 7 },
      ],
    )
    expect(plan.toInsert).toEqual([{ color: 'أسود', size: 'M', stock: 7 }])
  })
})
