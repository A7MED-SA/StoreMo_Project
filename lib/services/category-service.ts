'use client'

import { createBrowserClient } from '@/lib/supabase/client'
import type { Category } from '@/lib/types'

export type CategoryInput = {
  id?: string
  name: string
  slug: string
}

type SupabaseError = { code?: string; message: string }

export function mapCategoryError(error: SupabaseError): string {
  if (error.code === '23503') return 'مش ممكن تحذف قسم لسه فيه منتجات مرتبطة بيه.'
  if (error.code === '23505') return 'الـ slug ده مستخدم في قسم تاني.'
  return error.message
}

export async function listAllCategories(): Promise<Category[]> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from('categories').select('*').order('name')
  if (error) throw new Error(mapCategoryError(error))
  return (data ?? []) as Category[]
}

export async function saveCategory(input: CategoryInput): Promise<string> {
  const supabase = createBrowserClient()

  if (input.id) {
    const { error } = await supabase
      .from('categories')
      .update({ name: input.name, slug: input.slug })
      .eq('id', input.id)
    if (error) throw new Error(mapCategoryError(error))
    return input.id
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({ name: input.name, slug: input.slug })
    .select('id')
    .single()
  if (error) throw new Error(mapCategoryError(error))
  return data.id as string
}

export async function deleteCategory(id: string): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw new Error(mapCategoryError(error))
}
