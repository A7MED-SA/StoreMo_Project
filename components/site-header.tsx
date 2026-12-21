'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useCart } from '@/lib/store/cart'

export function SiteHeader() {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0))
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
    <header className="sticky top-0 z-40 border-b border-brand/10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          <span className="text-brand">Store</span>
          <span className="text-accent">Mo</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-semibold">
          <Link href="/" className="hover:text-brand">الرئيسية</Link>
          <Link href="/products" className="hover:text-brand">المنتجات</Link>
          <Link
            href="/cart"
            className="relative rounded-full bg-brand px-4 py-2 text-white transition hover:bg-brand/90"
          >
            السلة
            {mounted && count > 0 && (
              <span className="absolute -top-1 -left-1 grid h-5 w-5 place-items-center rounded-full bg-accent text-[11px] text-white">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  )
}
