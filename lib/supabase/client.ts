import { createBrowserClient as createSupabaseBrowserClient } from '@supabase/ssr'
import { env } from '@/lib/env'

export function createBrowserClient() {
  return createSupabaseBrowserClient(env.supabaseUrl, env.supabaseAnonKey)
}
