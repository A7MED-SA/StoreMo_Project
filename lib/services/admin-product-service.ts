'use client'

import { createBrowserClient } from '@/lib/supabase/client'
import type { Product } from '@/lib/types'

export type ProductInput = {
  id?: string
  name: string
  slug: string
  description: string
  price: number
  category_id: string | null
  is_active: boolean
}

export type VariantInput = {
  color: string
  size: string
  stock: number
}

export async function listAllProducts(): Promise<Product[]> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, product_images(*), product_variants(*)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Product[]
}

export async function saveProduct(input: ProductInput): Promise<string> {
  const supabase = createBrowserClient()
  const payload = {
    name: input.name,
    slug: input.slug,
    description: input.description || null,
    price: input.price,
    category_id: input.category_id,
    is_active: input.is_active,
  }

  if (input.id) {
    const { error } = await supabase.from('products').update(payload).eq('id', input.id)
    if (error) throw new Error(error.message)
    return input.id
  }

  const { data, error } = await supabase.from('products').insert(payload).select('id').single()
  if (error) throw new Error(error.message)
  return data.id as string
}

export async function setProductActive(id: string, isActive: boolean): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase.from('products').update({ is_active: isActive }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteProduct(id: string): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function replaceImages(productId: string, urls: string[]): Promise<void> {
  const supabase = createBrowserClient()
  const { error: delError } = await supabase.from('product_images').delete().eq('product_id', productId)
  if (delError) throw new Error(delError.message)

  if (urls.length === 0) return
  const { error } = await supabase
    .from('product_images')
    .insert(urls.map((url, index) => ({ product_id: productId, url, sort_order: index })))
  if (error) throw new Error(error.message)
}

export async function replaceVariants(productId: string, variants: VariantInput[]): Promise<void> {
  const supabase = createBrowserClient()
  const { error: delError } = await supabase.from('product_variants').delete().eq('product_id', productId)
  if (delError) throw new Error(delError.message)

  if (variants.length === 0) return
  const { error } = await supabase
    .from('product_variants')
    .insert(variants.map((v) => ({ product_id: productId, ...v })))
  if (error) throw new Error(error.message)
}

export async function uploadProductImage(file: File): Promise<string> {
  const supabase = createBrowserClient()
  const path = `${crypto.randomUUID()}-${file.name}`

  const { error } = await supabase.storage
    .from('product-images')
    .upload(path, file, { contentType: file.type })

  if (error) throw new Error('فشل رفع الصورة.')

  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}
