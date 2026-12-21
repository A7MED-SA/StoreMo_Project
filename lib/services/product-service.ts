import { createBrowserClient } from '@/lib/supabase/client'
import type { Category, Product } from '@/lib/types'

export type ProductFilters = {
  category?: string
  color?: string
  size?: string
  maxPrice?: number
}

const PRODUCT_SELECT = '*, product_images(*), product_variants(*)'

export async function listProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const supabase = createBrowserClient()
  let query = supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (filters.category) query = query.eq('category_id', filters.category)
  if (filters.maxPrice) query = query.lte('price', filters.maxPrice)

  const { data, error } = await query
  if (error) throw new Error(error.message)

  let products = (data ?? []) as Product[]
  if (filters.color) {
    products = products.filter((p) =>
      p.product_variants.some((v) => v.color === filters.color && v.stock > 0),
    )
  }
  if (filters.size) {
    products = products.filter((p) =>
      p.product_variants.some((v) => v.size === filters.size && v.stock > 0),
    )
  }
  return products
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as Product) ?? null
}

export async function listCategories(): Promise<Category[]> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from('categories').select('*').order('name')
  if (error) throw new Error(error.message)
  return (data ?? []) as Category[]
}
