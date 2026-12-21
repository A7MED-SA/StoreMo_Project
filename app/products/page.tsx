'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ProductCard } from '@/components/product-card'
import { FilterIcon, SearchIcon } from '@/components/icons'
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

  const hasFilters = Boolean(search || color || size || maxPrice)

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="sticker -rotate-2 bg-sky">الكل هنا</span>
          <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">المنتجات</h1>
        </div>
        <p className="chip bg-white">
          {loading ? 'بيحمّل…' : `${filtered.length} قطعة متاحة`}
        </p>
      </div>

      <div className="block-card mt-6 p-4">
        <div className="mb-3 flex items-center gap-2 font-display text-lg font-extrabold">
          <FilterIcon className="h-5 w-5 text-brand" />
          فلتر النتائج
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="دوّر على منتج…"
              aria-label="بحث في المنتجات"
              className="field pr-11"
            />
          </div>
          <select value={color} onChange={(e) => setColor(e.target.value)} aria-label="اللون" className="field">
            <option value="">كل الألوان</option>
            {colors.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={size} onChange={(e) => setSize(e.target.value)} aria-label="المقاس" className="field">
            <option value="">كل المقاسات</option>
            {sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="أقصى سعر" className="field">
            <option value="">أي سعر</option>
            <option value="300">حتى 300 ج.م</option>
            <option value="500">حتى 500 ج.م</option>
            <option value="800">حتى 800 ج.م</option>
          </select>
          <button
            onClick={() => {
              setSearch('')
              setColor('')
              setSize('')
              setMaxPrice('')
            }}
            disabled={!hasFilters}
            className="btn-ghost py-3 text-sm disabled:opacity-40"
          >
            مسح الفلاتر
          </button>
        </div>
      </div>

      {loading && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="block-card-flat h-72 animate-pulse bg-brand-soft/60" />
          ))}
        </div>
      )}
      {error && <p className="block-card-flat mt-8 bg-red-50 p-4 font-bold text-red-700">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <div className="block-card-flat mt-8 p-10 text-center">
          <p className="font-display text-xl font-extrabold">مفيش منتجات مطابقة للفلاتر دي</p>
          <p className="mt-2 text-muted">جرّب تشيل فلتر أو اتنين.</p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="block-card-flat h-64 animate-pulse bg-brand-soft/60" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  )
}
