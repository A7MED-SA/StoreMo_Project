'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ProductCard } from '@/components/product-card'
import {
  ArrowLeftIcon,
  CashIcon,
  ShirtIcon,
  SparkIcon,
  TruckIcon,
  WalletIcon,
  WhatsAppIcon,
} from '@/components/icons'
import { listCategories, listProducts } from '@/lib/services/product-service'
import type { Category, Product } from '@/lib/types'

const TRUST = [
  {
    icon: CashIcon,
    bg: 'bg-butter',
    title: 'دفع عند الاستلام',
    text: 'استلم أول وبعدها ادفع، من غير أي قلق.',
  },
  {
    icon: WalletIcon,
    bg: 'bg-pink',
    title: 'فودافون كاش',
    text: 'حوّل وارفع صورة الإثبات، وإحنا نأكد الطلب.',
  },
  {
    icon: TruckIcon,
    bg: 'bg-sky',
    title: 'شحن لكل مصر',
    text: '27 محافظة، والشحن بيتحدد حسب محافظتك.',
  },
  {
    icon: WhatsAppIcon,
    bg: 'bg-lime',
    title: 'متابعة على واتساب',
    text: 'بعد الطلب بنكلمك على واتساب لحد التسليم.',
  },
]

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
      {/* Hero */}
      <section className="relative overflow-hidden border-b-[3px] border-ink bg-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div className="relative">
            <span className="sticker -rotate-2 bg-lime">ملابس شبابية</span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.25] sm:text-5xl lg:text-6xl">
              لبسك على{' '}
              <span className="inline-block -rotate-1 rounded-xl border-[3px] border-ink bg-brand px-2 text-white">
                ذوقك
              </span>
              ،
              <br />
              وبألوان{' '}
              <span className="inline-block rotate-1 rounded-xl border-[3px] border-ink bg-butter px-2">
                حياتك
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
              اختار القطعة، اللون والمقاس، واطلب لحد باب البيت. دفع عند الاستلام أو فودافون كاش،
              والمتابعة على واتساب.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn-primary">
                اتصفح المنتجات
                <ArrowLeftIcon className="h-5 w-5" />
              </Link>
              <Link href="/cart" className="btn-ghost">
                السلة
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2 text-xs">
              <span className="chip bg-white">شحن 27 محافظة</span>
              <span className="chip bg-white">بدون رسوم خفية</span>
              <span className="chip bg-white">مقاسات لكل الأجسام</span>
            </div>
          </div>

          {/* Decorative collage */}
          <div aria-hidden="true" className="relative mx-auto hidden h-80 w-72 sm:block lg:h-96 lg:w-80">
            <div className="absolute inset-x-6 top-6 h-64 rotate-6 rounded-[2rem] border-[3px] border-ink bg-sky lg:h-72" />
            <div className="absolute inset-x-10 top-0 h-64 -rotate-6 rounded-[2rem] border-[3px] border-ink bg-pink lg:h-72" />
            <div className="absolute inset-x-8 top-12 grid h-56 place-items-center rounded-[2rem] border-[3px] border-ink bg-white shadow-block-lg lg:h-64">
              <ShirtIcon className="h-32 w-32 text-brand lg:h-40 lg:w-40" />
            </div>
            <span className="absolute -right-2 top-2 rotate-6 rounded-full border-[3px] border-ink bg-lime px-3 py-1 font-display text-sm font-extrabold shadow-block">
              جديد!
            </span>
            <span className="absolute -left-3 bottom-8 -rotate-6 rounded-2xl border-[3px] border-ink bg-butter px-3 py-2 text-sm font-extrabold shadow-block">
              كل المقاسات
            </span>
            <div className="absolute -bottom-2 right-1/2 h-8 w-8 translate-x-1/2 rounded-full border-[3px] border-ink bg-brand" />
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-b-[3px] border-ink bg-brand py-2 text-white">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap px-4 font-display text-sm font-extrabold sm:text-base">
          {[0, 1].map((i) => (
            <span key={i} className="flex gap-8">
              <span>قطع جديدة كل أسبوع</span>
              <span>✦</span>
              <span>شحن لكل المحافظات</span>
              <span>✦</span>
              <span>دفع عند الاستلام</span>
              <span>✦</span>
              <span>فودافون كاش</span>
              <span>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="section-title">تسوّق حسب القسم</h2>
          <Link href="/products" className="link-underline text-sm font-extrabold">
            كل المنتجات
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              href={`/products?category=${c.id}`}
              className={`chip px-5 py-2.5 text-base transition-transform hover:-rotate-2 ${
                ['bg-lime', 'bg-sky', 'bg-pink', 'bg-butter', 'bg-brand-soft'][i % 5]
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <SparkIcon className="h-7 w-7 text-accent" />
          <h2 className="section-title">أحدث القطع</h2>
          <span className="chip -rotate-2 bg-butter text-xs">وصل حديثًا</span>
        </div>

        {loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="block-card-flat h-72 animate-pulse bg-brand-soft/60" />
            ))}
          </div>
        )}
        {error && (
          <p className="block-card-flat bg-red-50 p-4 font-bold text-red-700">{error}</p>
        )}
        {!loading && !error && products.length === 0 && (
          <p className="block-card-flat p-6 text-muted">مفيش منتجات متاحة حاليًا.</p>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="border-y-[3px] border-ink bg-brand-soft">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="section-title">ليه Store Mo؟</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map(({ icon: Icon, bg, title, text }) => (
              <div key={title} className="block-card p-5">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink ${bg}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="block-card relative overflow-hidden bg-butter p-8 text-center sm:p-12">
          <span aria-hidden="true" className="absolute -right-6 -top-6 h-20 w-20 rounded-full border-[3px] border-ink bg-pink" />
          <span aria-hidden="true" className="absolute -bottom-6 -left-6 h-24 w-24 rotate-12 rounded-2xl border-[3px] border-ink bg-sky" />
          <h2 className="relative font-display text-3xl font-extrabold sm:text-4xl">جاهز تلبس حاجة جديدة؟</h2>
          <p className="relative mx-auto mt-3 max-w-md text-ink/80">
            اختار قطعتك دلوقتي، وإحنا نوصّلها لباب البيت.
          </p>
          <Link href="/products" className="btn-primary relative mt-6">
            ابدأ التسوق
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  )
}
