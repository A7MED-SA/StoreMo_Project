'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { waLink } from '@/lib/domain/whatsapp'
import { getStoreSettings } from '@/lib/services/settings-service'
import type { CreateOrderResult } from '@/lib/types'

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
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="text-6xl">🎉</div>
      <h1 className="mt-4 text-3xl font-extrabold">تم استلام طلبك!</h1>
      {order ? (
        <p className="mt-2 text-muted">
          رقم الطلب <span className="font-bold text-foreground">{order.order_number}</span> — الإجمالي{' '}
          <span className="font-bold text-brand">{order.total} ج.م</span>
        </p>
      ) : (
        <p className="mt-2 text-muted">طلبك اتسجل وهنكلمك لتأكيده.</p>
      )}
      <p className="mt-4 text-muted">هنكلمك على الواتساب لتأكيد الطلب والشحن.</p>

      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer"
          className="mt-8 inline-block rounded-full bg-[#25D366] px-8 py-3 font-bold text-white">
          تواصل معنا على واتساب
        </a>
      )}

      <div className="mt-4">
        <Link href="/products" className="text-brand underline">كمّل تسوق</Link>
      </div>
    </div>
  )
}
