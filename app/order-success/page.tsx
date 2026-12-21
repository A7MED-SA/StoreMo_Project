'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { waLink } from '@/lib/domain/whatsapp'
import { getStoreSettings } from '@/lib/services/settings-service'

function SuccessContent() {
  const params = useSearchParams()
  const number = params.get('number') ?? ''
  const total = params.get('total') ?? ''
  const [whatsapp, setWhatsapp] = useState('')

  useEffect(() => {
    getStoreSettings()
      .then((s) => setWhatsapp(s.whatsapp_number))
      .catch(() => undefined)
  }, [])

  const message = `أهلاً، أنا طلبت أوردر رقم ${number} بإجمالي ${total} ج.م وعايز أتابع معاكم.`
  const link = whatsapp ? waLink(whatsapp, message) : ''

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="text-6xl">🎉</div>
      <h1 className="mt-4 text-3xl font-extrabold">تم استلام طلبك!</h1>
      <p className="mt-2 text-muted">
        رقم الطلب <span className="font-bold text-foreground">{number}</span> — الإجمالي{' '}
        <span className="font-bold text-brand">{total} ج.م</span>
      </p>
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

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<p className="p-10 text-muted">بيحمّل…</p>}>
      <SuccessContent />
    </Suspense>
  )
}
