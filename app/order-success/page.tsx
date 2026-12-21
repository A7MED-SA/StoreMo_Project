'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { waLink } from '@/lib/domain/whatsapp'
import { getStoreSettings } from '@/lib/services/settings-service'
import type { CreateOrderResult } from '@/lib/types'
import { ArrowLeftIcon, CheckIcon, WhatsAppIcon } from '@/components/icons'

const LAST_ORDER_KEY = 'store-mo-last-order'

export default function OrderSuccessPage() {
  const [order, setOrder] = useState<CreateOrderResult | null>(null)
  const [whatsapp, setWhatsapp] = useState('')

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_KEY)
      if (raw) setOrder(JSON.parse(raw) as CreateOrderResult)
    } catch {
      // ignore corrupt storage
    }
    getStoreSettings()
      .then((s) => setWhatsapp(s.whatsapp_number))
      .catch(() => undefined)
  }, [])

  const message = order
    ? `أهلاً، أنا طلبت أوردر رقم ${order.order_number} بإجمالي ${order.total} ج.م وعايز أتابع معاكم.`
    : 'أهلاً، أنا عملت أوردر من الموقع وعايز أتابع معاكم.'
  const link = whatsapp ? waLink(whatsapp, message) : ''

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="block-card relative overflow-hidden p-8 text-center sm:p-10">
        <span aria-hidden="true" className="absolute -left-6 -top-6 h-20 w-20 rounded-full border-[3px] border-ink bg-lime" />
        <span aria-hidden="true" className="absolute -bottom-8 -right-6 h-24 w-24 rotate-12 rounded-2xl border-[3px] border-ink bg-pink" />

        <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border-[3px] border-ink bg-lime shadow-block">
          <CheckIcon className="h-8 w-8" />
        </span>
        <h1 className="relative mt-5 font-display text-3xl font-extrabold">تم استلام طلبك!</h1>

        {order ? (
          <div className="relative mt-5 rounded-2xl border-[3px] border-dashed border-ink bg-paper p-4">
            <p className="text-sm text-muted">رقم الطلب</p>
            <p className="font-display text-2xl font-extrabold">{order.order_number}</p>
            <p className="mt-2 text-sm text-muted">الإجمالي</p>
            <p className="font-display text-2xl font-extrabold text-brand">{order.total} ج.م</p>
          </div>
        ) : (
          <p className="relative mt-3 text-muted">طلبك اتسجل وهنكلمك لتأكيده.</p>
        )}

        <p className="relative mt-4 text-muted">هنكلمك على واتساب لتأكيد الطلب والشحن.</p>

        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className="btn-wa relative mt-6 w-full">
            <WhatsAppIcon className="h-5 w-5" />
            تابع طلبك على واتساب
          </a>
        )}

        <Link href="/products" className="relative mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold underline underline-offset-4 hover:text-brand">
          كمّل تسوق
          <ArrowLeftIcon className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
