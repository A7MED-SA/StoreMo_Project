'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ProductCard } from '@/components/product-card'
import { listCategories, listProducts } from '@/lib/services/product-service'
import type { Category, Product } from '@/lib/types'

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([listProducts(), listCategories()])
      .then(([p, c]) => {
        setProducts(p)
        setCategories(c)
      })
      .catch(() => setError('مش قدرنا نحمّل المنتجات، حاول تحدّث الصفحة.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <section className="bg-gradient-to-l from-brand-soft via-white to-orange-50 px-4 py-16 text-center">
        <h1 className="mx-auto max-w-2xl text-4xl font-extrabold leading-snug sm:text-5xl">
          لبسك على <span className="text-brand">ذوقك</span>، بألوان
          <span className="text-accent"> حياتك</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted">
          اختار القطعة، اللون والمقاس، واطلب لحد باب البيت. دفع عند الاستلام أو فودافون كاش.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3 font-bold text-white transition hover:bg-brand/90"
        >
          اتصفح المنتجات
        </Link>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.id}`}
              className="rounded-full border border-brand/20 bg-white px-4 py-2 text-sm font-semibold hover:border-brand hover:text-brand"
            >
              {c.name}
            </Link>
          ))}
        </div>

        <h2 className="mt-10 mb-6 text-2xl font-extrabold">أحدث القطع</h2>

        {loading && <p className="text-muted">بيحمّل…</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="text-muted">مفيش منتجات متاحة حاليًا.</p>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  )
}
