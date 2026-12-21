'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { getProductBySlug } from '@/lib/services/product-service'
import { useCart } from '@/lib/store/cart'
import type { Product } from '@/lib/types'

export default function ProductPage() {
  return (
    <Suspense fallback={<p className="p-10 text-muted">بيحمّل…</p>}>
      <ProductContent />
    </Suspense>
  )
}

function ProductContent() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const add = useCart((s) => s.add)
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    getProductBySlug(slug)
      .then((p) => {
        setProduct(p)
        if (p) {
          const first = p.product_variants.find((v) => v.stock > 0) ?? p.product_variants[0]
          setColor(first?.color ?? '')
          setSize(first?.size ?? '')
        }
      })
      .catch(() => setError('حصل خطأ في تحميل المنتج.'))
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(false), 1500)
    return () => clearTimeout(timer)
  }, [added])

  const colors = useMemo(
    () => [...new Set(product?.product_variants.map((v) => v.color) ?? [])],
    [product],
  )
  const sizes = useMemo(
    () => [...new Set(product?.product_variants.filter((v) => v.color === color).map((v) => v.size) ?? [])],
    [product, color],
  )
  const variant = product?.product_variants.find((v) => v.color === color && v.size === size)

  if (loading) return <p className="p-10 text-muted">بيحمّل…</p>
  if (error) return <p className="p-10 text-red-600">{error}</p>
  if (!product) {
    return (
      <div className="p-10 text-center">
        <p className="text-muted">المنتج مش موجود.</p>
        <Link href="/products" className="mt-4 inline-block text-brand underline">ارجع للمنتجات</Link>
      </div>
    )
  }

  const image = product.product_images?.[0]?.url

  function handleAdd() {
    if (!variant || !product) return
    add({
      variantId: variant.id,
      productId: product.id,
      name: product.name,
      color: variant.color,
      size: variant.size,
      unit_price: product.price,
      quantity: qty,
      image,
    })
    setAdded(true)
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2">
      <div className="overflow-hidden rounded-3xl bg-brand-soft">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="grid aspect-[3/4] place-items-center text-6xl">👕</div>
        )}
      </div>

      <div>
        <h1 className="text-3xl font-extrabold">{product.name}</h1>
        <p className="mt-2 text-2xl font-extrabold text-brand">{product.price} ج.م</p>
        {product.description && <p className="mt-4 leading-relaxed text-muted">{product.description}</p>}

        <div className="mt-6">
          <p className="mb-2 font-bold">اللون</p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c}
                onClick={() => { setColor(c); setSize('') }}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                  c === color ? 'border-brand bg-brand text-white' : 'border-brand/20 bg-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-2 font-bold">المقاس</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const v = product.product_variants.find((x) => x.color === color && x.size === s)
              const out = !v || v.stock === 0
              return (
                <button
                  key={s}
                  disabled={out}
                  onClick={() => setSize(s)}
                  className={`rounded-xl border px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                    s === size ? 'border-brand bg-brand text-white' : 'border-brand/20 bg-white'
                  }`}
                >
                  {s}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <p className="font-bold">الكمية</p>
          <div className="flex items-center gap-2 rounded-xl border border-brand/20 bg-white px-2 py-1">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-2 text-lg font-bold">−</button>
            <span className="w-6 text-center">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(q + 1, variant?.stock ?? 99))}
              className="px-2 text-lg font-bold"
            >+</button>
          </div>
          <span className="text-sm text-muted">
            {variant && variant.stock > 0 ? `متاح ${variant.stock} قطعة` : 'خلص من المخزون'}
          </span>
        </div>

        <button
          onClick={handleAdd}
          disabled={!variant || variant.stock === 0}
          className="mt-8 w-full rounded-full bg-brand py-3 font-bold text-white transition hover:bg-brand/90 disabled:opacity-40"
        >
          {added ? 'اتضافت للسلة ✓' : 'أضف للسلة'}
        </button>
        <button
          onClick={() => router.push('/cart')}
          className="mt-3 w-full rounded-full border border-brand py-3 font-bold text-brand"
        >
          روح للسلة
        </button>
      </div>
    </section>
  )
}
