'use client'

import { createBrowserClient } from '@/lib/supabase/client'

export async function signInAdmin(email: string, password: string): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error('البريد أو كلمة المرور غير صحيحة.')
}

export async function signOutAdmin(): Promise<void> {
  const supabase = createBrowserClient()
  await supabase.auth.signOut()
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const supabase = createBrowserClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return false

  const { data } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  return Boolean(data)
}
