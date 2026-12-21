'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { deleteProduct, listAllProducts, setProductActive } from '@/lib/services/admin-product-service'
import type { Product } from '@/lib/types'
import { PlusIcon, ShirtIcon } from '@/components/icons'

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">المنتجات</h1>
        <Link href="/admin/products/new" className="btn-primary py-2 text-sm">
          <PlusIcon className="h-4 w-4" />
          منتج جديد
        </Link>
      </div>

      {error && <p className="mt-4 rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
      {loading && <p className="mt-6 text-muted">بيحمّل…</p>}

      <div className="mt-6 space-y-3">
        {products.map((p) => (
          <div key={p.id} className="block-card flex flex-wrap items-center gap-3 p-3">
            <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg border-2 border-ink bg-sky">
              {p.product_images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.product_images[0].url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center">
                  <ShirtIcon className="h-6 w-6 text-ink/40" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{p.name}</p>
              <p className="text-sm text-muted">{p.price} ج.م · {p.product_variants.length} متغير</p>
            </div>
            <span className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold ${p.is_active ? 'bg-lime' : 'bg-gray-100 text-gray-600'}`}>
              {p.is_active ? 'ظاهر' : 'مخفي'}
            </span>
            <button onClick={() => toggle(p)} className="rounded-full border-[3px] border-ink bg-white px-3 py-1 text-sm font-bold hover:bg-brand-soft">
              {p.is_active ? 'إخفاء' : 'إظهار'}
            </button>
            <Link href={`/admin/products/${p.id}`} className="rounded-full border-[3px] border-ink bg-white px-3 py-1 text-sm font-bold hover:bg-brand-soft">
              تعديل
            </Link>
            <button onClick={() => remove(p)} className="text-sm font-bold text-red-600 hover:underline">
              حذف
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
