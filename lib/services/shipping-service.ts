import { createBrowserClient } from '@/lib/supabase/client'
import type { ShippingRate } from '@/lib/types'

export async function listShippingRates(): Promise<ShippingRate[]> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from('shipping_rates')
    .select('*')
    .order('governorate')

  if (error) throw new Error(error.message)
  return (data ?? []) as ShippingRate[]
}

export async function getShippingFee(governorate: string): Promise<number | null> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from('shipping_rates')
    .select('fee')
    .eq('governorate', governorate)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data ? Number(data.fee) : null
}

export async function upsertShippingRate(governorate: string, fee: number): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase
    .from('shipping_rates')
    .upsert({ governorate, fee })
  if (error) throw new Error(error.message)
}

export async function deleteShippingRate(governorate: string): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase
    .from('shipping_rates')
    .delete()
    .eq('governorate', governorate)
  if (error) throw new Error(error.message)
}
