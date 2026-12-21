import { createBrowserClient } from '@/lib/supabase/client'
import type { StoreSettings } from '@/lib/types'

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from('store_settings')
    .select('store_name, whatsapp_number, vodafone_cash_number, vodafone_cash_enabled')
    .eq('id', 1)
    .single()

  if (error) throw new Error(error.message)
  return data as StoreSettings
}

export async function updateStoreSettings(settings: StoreSettings): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase.from('store_settings').update(settings).eq('id', 1)
  if (error) throw new Error(error.message)
}
