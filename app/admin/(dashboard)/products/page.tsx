'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { deleteProduct, listAllProducts, setProductActive } from '@/lib/services/admin-product-service'
import type { Product } from '@/lib/types'

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    listAllProducts()
      .then(setProducts)
      .catch(() => setError('مش قدرنا نحمّل المنتجات.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  async function toggle(product: Product) {
    try {
      await setProductActive(product.id, !product.is_active)
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, is_active: !p.is_active } : p)))
    } catch {
      setError('فشل تحديث المنتج.')
    }
  }

  async function remove(product: Product) {
    if (!confirm(`حذف "${product.name}" نهائيًا؟`)) return
    try {
      await deleteProduct(product.id)
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
    } catch {
      setError('فشل الحذف (ممكن يكون مرتبط بطلبات سابقة).')
    }
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">المنتجات</h1>
        <Link href="/admin/products/new" className="rounded-full bg-brand px-5 py-2 text-sm font-bold text-white">
          + منتج جديد
        </Link>
      </div>

      {error && <p className="mt-4 text-red-600">{error}</p>}
      {loading && <p className="mt-6 text-muted">بيحمّل…</p>}

      <div className="mt-6 space-y-3">
        {products.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-brand/10">
            <div className="h-16 w-14 overflow-hidden rounded-lg bg-brand-soft">
              {p.product_images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.product_images[0].url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center">👕</div>
              )}
            </div>
            <div className="flex-1">
              <p className="font-bold">{p.name}</p>
              <p className="text-sm text-muted">{p.price} ج.م · {p.product_variants.length} متغير</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {p.is_active ? 'ظاهر' : 'مخفي'}
            </span>
            <button onClick={() => toggle(p)} className="rounded-full border border-brand/20 px-3 py-1 text-sm font-semibold">
              {p.is_active ? 'إخفاء' : 'إظهار'}
            </button>
            <Link href={`/admin/products/${p.id}`} className="rounded-full border border-brand/20 px-3 py-1 text-sm font-semibold">
              تعديل
            </Link>
            <button onClick={() => remove(p)} className="text-sm text-red-600">حذف</button>
          </div>
        ))}
      </div>
    </section>
  )
}
