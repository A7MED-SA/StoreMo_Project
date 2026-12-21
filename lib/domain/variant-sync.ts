export type ExistingVariant = { id: string; color: string; size: string; stock: number }
export type DesiredVariant = { color: string; size: string; stock: number }

export type VariantSyncPlan = {
  toInsert: DesiredVariant[]
  toUpdate: { id: string; stock: number }[]
  toDelete: string[]
}

const keyOf = (v: { color: string; size: string }) => `${v.color}::${v.size}`

/**
 * Plans the smallest set of DB operations that turns `existing` variants into
 * `desired`, keeping the ids of unchanged color/size combinations so carts and
 * orders that reference them stay valid.
 */
export function planVariantSync(
  existing: ExistingVariant[],
  desired: DesiredVariant[],
): VariantSyncPlan {
  const desiredByKey = new Map<string, DesiredVariant>()
  for (const v of desired) desiredByKey.set(keyOf(v), v)

  const existingByKey = new Map(existing.map((v) => [keyOf(v), v]))

  const plan: VariantSyncPlan = { toInsert: [], toUpdate: [], toDelete: [] }

  for (const [key, v] of desiredByKey) {
    const current = existingByKey.get(key)
    if (!current) plan.toInsert.push(v)
    else if (current.stock !== v.stock) plan.toUpdate.push({ id: current.id, stock: v.stock })
  }

  for (const [key, v] of existingByKey) {
    if (!desiredByKey.has(key)) plan.toDelete.push(v.id)
  }

  return plan
}
