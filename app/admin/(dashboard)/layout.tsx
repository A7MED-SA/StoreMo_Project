'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { isCurrentUserAdmin, signOutAdmin } from '@/lib/services/auth-service'
import { ShirtIcon } from '@/components/icons'

const NAV = [
  { href: '/admin/orders', label: 'الطلبات' },
  { href: '/admin/products', label: 'المنتجات' },
  { href: '/admin/categories', label: 'الأقسام' },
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

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      {state !== 'ok' && (
        <p className="mb-3 rounded-xl border-2 border-ink/10 bg-brand-soft/60 px-4 py-2 text-sm font-bold text-muted">
          {state === 'loading' ? 'بيتحقق من الصلاحية…' : 'مش مصرح، بنحوّلك…'}
        </p>
      )}
      <div className="block-card flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl border-[3px] border-ink bg-brand text-white">
            <ShirtIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-lg font-extrabold leading-none">لوحة التحكم</p>
            <p className="mt-0.5 text-[11px] font-bold text-muted">Store Mo Admin</p>
          </div>
        </div>

        <nav className="flex flex-wrap gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full border-[3px] border-transparent px-4 py-2 text-sm font-extrabold transition-colors hover:border-ink hover:bg-lime"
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
          className="rounded-full border-[3px] border-ink bg-white px-4 py-2 text-sm font-extrabold shadow-block transition-colors hover:bg-accent hover:text-white"
        >
          خروج
        </button>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  )
}
