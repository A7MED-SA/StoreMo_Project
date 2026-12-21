'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ProductCard } from '@/components/product-card'
import { listProducts } from '@/lib/services/product-service'
import type { Product } from '@/lib/types'

function ProductsContent() {
  const params = useSearchParams()
  const category = params.get('category') ?? ''
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    listProducts()
      .then(setProducts)
      .catch(() => setError('مش قدرنا نحمّل المنتجات، حاول تحدّث الصفحة.'))
      .finally(() => setLoading(false))
  }, [])

  const { colors, sizes } = useMemo(() => {
    const c = new Set<string>()
    const s = new Set<string>()
    products.forEach((p) =>
      p.product_variants.forEach((v) => {
        c.add(v.color)
        s.add(v.size)
      }),
    )
    return { colors: [...c], sizes: [...s] }
  }, [products])

  const filtered = products.filter((p) => {
    if (category && p.category_id !== category) return false
    if (search && !p.name.includes(search)) return false
    if (maxPrice && p.price > Number(maxPrice)) return false
    if (color && !p.product_variants.some((v) => v.color === color && v.stock > 0)) return false
    if (size && !p.product_variants.some((v) => v.size === size && v.stock > 0)) return false
    return true
  })

  const selectClass =
    'rounded-xl border border-brand/20 bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none'

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">المنتجات</h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="دوّر على منتج…"
          className={selectClass}
        />
        <select value={color} onChange={(e) => setColor(e.target.value)} className={selectClass}>
          <option value="">كل الألوان</option>
          {colors.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={size} onChange={(e) => setSize(e.target.value)} className={selectClass}>
          <option value="">كل المقاسات</option>
          {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={selectClass}>
          <option value="">أي سعر</option>
          <option value="300">حتى 300 ج.م</option>
          <option value="500">حتى 500 ج.م</option>
          <option value="800">حتى 800 ج.م</option>
        </select>
        <button
          onClick={() => { setSearch(''); setColor(''); setSize(''); setMaxPrice('') }}
          className="rounded-xl border border-brand/20 px-3 py-2 text-sm font-semibold hover:bg-brand-soft"
        >
          مسح الفلاتر
        </button>
      </div>

      {loading && <p className="mt-8 text-muted">بيحمّل…</p>}
      {error && <p className="mt-8 text-red-600">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="mt-8 text-muted">مفيش منتجات مطابقة للفلاتر دي.</p>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="p-10 text-muted">بيحمّل…</p>}>
      <ProductsContent />
    </Suspense>
  )
}
