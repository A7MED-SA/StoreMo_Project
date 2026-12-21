'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { getProductBySlug } from '@/lib/services/product-service'
import { useCart } from '@/lib/store/cart'
import type { Product } from '@/lib/types'
import {
  ArrowLeftIcon,
  CartIcon,
  CheckIcon,
  MinusIcon,
  PlusIcon,
  ShirtIcon,
} from '@/components/icons'

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="block-card-flat h-96 animate-pulse bg-brand-soft/60" />
        </div>
      }
    >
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
  const [imageIndex, setImageIndex] = useState(0)

  useEffect(() => {
    getProductBySlug(slug)
      .then((p) => {
        setProduct(p)
        setImageIndex(0)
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

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="block-card-flat h-96 animate-pulse bg-brand-soft/60" />
      </div>
    )
  }
  if (error) {
    return <p className="block-card-flat mx-4 my-10 bg-red-50 p-4 font-bold text-red-700">{error}</p>
  }
  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="block-card p-10">
          <ShirtIcon className="mx-auto h-16 w-16 text-muted" />
          <p className="mt-4 font-display text-2xl font-extrabold">المنتج مش موجود</p>
          <Link href="/products" className="btn-primary mt-6">
            ارجع للمنتجات
          </Link>
        </div>
      </div>
    )
  }

  const images = product.product_images ?? []
  const image = images[imageIndex]?.url ?? images[0]?.url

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
    <section className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-extrabold hover:text-brand">
        <ArrowLeftIcon className="h-4 w-4 rotate-180" />
        كل المنتجات
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:items-start">
        <div className="relative">
          <div className="block-card relative overflow-hidden bg-sky">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={product.name} className="aspect-[3/4] h-full w-full object-cover" />
            ) : (
              <div className="grid aspect-[3/4] place-items-center">
                <ShirtIcon className="h-24 w-24 text-ink/35" />
              </div>
            )}
          </div>
          <span className="sticker absolute -top-3 right-4 -rotate-3 bg-lime">قطعة مميزة</span>
          {images.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`عرض صورة ${i + 1}`}
                  aria-pressed={i === imageIndex}
                  className={`h-16 w-14 overflow-hidden rounded-lg border-[3px] bg-white transition-transform hover:-rotate-2 ${
                    i === imageIndex ? 'border-brand' : 'border-ink/20'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:sticky md:top-28">
          <h1 className="font-display text-3xl font-extrabold leading-snug sm:text-4xl">{product.name}</h1>
          <p className="mt-3 font-display text-3xl font-extrabold text-brand">
            {product.price} <span className="text-lg">ج.م</span>
          </p>
          {product.description && (
            <p className="mt-4 leading-relaxed text-muted">{product.description}</p>
          )}

          <div className="mt-6">
            <p className="mb-2 font-extrabold">
              اللون {color && <span className="text-muted">— {color}</span>}
            </p>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setColor(c)
                    setSize('')
                    setQty(1)
                  }}
                  aria-pressed={c === color}
                  className={`rounded-full border-[3px] border-ink px-4 py-2 text-sm font-extrabold transition-colors ${
                    c === color ? 'bg-brand text-white' : 'bg-white hover:bg-brand-soft'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 font-extrabold">المقاس</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const v = product.product_variants.find((x) => x.color === color && x.size === s)
                const out = !v || v.stock === 0
                return (
                  <button
                    key={s}
                    disabled={out}
                    onClick={() => {
                      setSize(s)
                      setQty(1)
                    }}
                    aria-pressed={s === size}
                    className={`min-w-12 rounded-xl border-[3px] border-ink px-4 py-2 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      s === size ? 'bg-brand text-white' : 'bg-white hover:bg-brand-soft'
                    }`}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <p className="font-extrabold">الكمية</p>
            <div className="flex items-center gap-1 rounded-full border-[3px] border-ink bg-white p-1">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="تقليل الكمية"
                className="grid h-8 w-8 place-items-center rounded-full hover:bg-brand-soft"
              >
                <MinusIcon className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-extrabold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(q + 1, variant?.stock ?? 99))}
                aria-label="زيادة الكمية"
                className="grid h-8 w-8 place-items-center rounded-full hover:bg-brand-soft"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>
            <span className={`chip text-xs ${variant && variant.stock > 0 ? 'bg-lime' : 'bg-paper text-muted'}`}>
              {variant && variant.stock > 0 ? `متاح ${variant.stock} قطعة` : 'خلص من المخزون'}
            </span>
          </div>

          <button
            onClick={handleAdd}
            disabled={!variant || variant.stock === 0}
            className={`mt-8 w-full ${added ? 'btn-accent' : 'btn-primary'} disabled:opacity-40`}
          >
            {added ? (
              <>
                <CheckIcon className="h-5 w-5" />
                اتضافت للسلة
              </>
            ) : (
              <>
                <CartIcon className="h-5 w-5" />
                أضف للسلة
              </>
            )}
          </button>
          <button onClick={() => router.push('/cart')} className="btn-ghost mt-3 w-full">
            روح للسلة
          </button>

          <ul className="mt-6 space-y-2 text-sm text-muted">
            <li>• الدفع عند الاستلام أو فودافون كاش.</li>
            <li>• الشحن لكل محافظات مصر، والسعر حسب المحافظة.</li>
            <li>• بعد الطلب بنكلمك على واتساب للتأكيد.</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
