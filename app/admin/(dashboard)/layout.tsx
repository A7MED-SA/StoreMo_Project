'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { isCurrentUserAdmin, signOutAdmin } from '@/lib/services/auth-service'

const NAV = [
  { href: '/admin/orders', label: 'الطلبات' },
  { href: '/admin/products', label: 'المنتجات' },
  { href: '/admin/shipping', label: 'الشحن' },
  { href: '/admin/settings', label: 'الإعدادات' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [state, setState] = useState<'loading' | 'ok' | 'denied'>('loading')

  useEffect(() => {
    isCurrentUserAdmin().then((ok) => setState(ok ? 'ok' : 'denied'))
  }, [])

  useEffect(() => {
    if (state === 'denied') router.replace('/admin/login')
  }, [state, router])

  if (state !== 'ok') {
    return (
      <p className="p-10 text-center text-muted">
        {state === 'loading' ? 'بيتحقق من الصلاحية…' : 'مش مصرح، بنحوّلك…'}
      </p>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 ring-1 ring-brand/10">
        <nav className="flex flex-wrap gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-brand-soft"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={async () => {
            await signOutAdmin()
            router.replace('/admin/login')
          }}
          className="rounded-full border border-brand/20 px-4 py-2 text-sm font-semibold hover:bg-brand-soft"
        >
          خروج
        </button>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  )
}
