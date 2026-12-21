'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { waLink } from '@/lib/domain/whatsapp'
import { ORDER_STATUSES, STATUS_CLASSES, STATUS_LABELS } from '@/lib/order-status'
import { getOrder, getPaymentProofUrl, updateOrderStatus } from '@/lib/services/order-service'
import type { Order, OrderStatus } from '@/lib/types'
import { ArrowLeftIcon, WhatsAppIcon } from '@/components/icons'

function OrderDetailContent() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [proofUrl, setProofUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getOrder(id)
      .then(async (o) => {
        setOrder(o)
        if (o?.payment_proof_url) setProofUrl(await getPaymentProofUrl(o.payment_proof_url))
      })
      .catch(() => setError('مش قدرنا نحمّل الطلب.'))
      .finally(() => setLoading(false))
  }, [id])

  async function changeStatus(status: OrderStatus) {
    if (!order) return
    try {
      await updateOrderStatus(order.id, status)
      setOrder({ ...order, status })
    } catch {
      setError('فشل تحديث الحالة.')
    }
  }

  if (loading) return <div className="block-card-flat h-48 animate-pulse bg-brand-soft/60" />
  if (error) return <p className="block-card-flat bg-red-50 p-4 font-bold text-red-700">{error}</p>
  if (!order) return <p className="text-muted">الطلب مش موجود.</p>

  const itemsText = order.order_items
    .map((i) => `${i.product_name} (${i.color}/${i.size}) ×${i.quantity}`)
    .join('\n')

  return (
    <section className="space-y-5">
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-extrabold hover:text-brand">
        <ArrowLeftIcon className="h-4 w-4 rotate-180" />
        كل الطلبات
      </Link>

      <div className="block-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold">{order.order_number}</h1>
            <p className="text-sm text-muted">{new Date(order.created_at).toLocaleString('ar-EG')}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_CLASSES[order.status]}`}>
              {STATUS_LABELS[order.status]}
            </span>
            <select
              value={order.status}
              onChange={(e) => changeStatus(e.target.value as OrderStatus)}
              aria-label="تغيير حالة الطلب"
              className="rounded-xl border-[3px] border-ink bg-white px-2 py-1 text-sm font-bold"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-2 rounded-2xl bg-brand-soft/60 p-4 text-sm sm:grid-cols-2">
          <p><span className="font-bold">الاسم:</span> {order.customer_name}</p>
          <p dir="ltr" className="text-right"><span className="font-bold">الموبايل:</span> {order.phone}</p>
          <p><span className="font-bold">المحافظة:</span> {order.governorate}</p>
          <p><span className="font-bold">الدفع:</span> {order.payment_method === 'COD' ? 'عند الاستلام' : 'فودافون كاش'}</p>
          <p className="sm:col-span-2"><span className="font-bold">العنوان:</span> {order.address}</p>
          {order.notes && <p className="sm:col-span-2"><span className="font-bold">ملاحظات:</span> {order.notes}</p>}
        </div>

        <a
          href={waLink(order.phone, `أهلاً ${order.customer_name}، بخصوص طلبك ${order.order_number}:\n${itemsText}\nالإجمالي: ${order.total} ج.م`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-wa mt-4 py-2 text-sm"
        >
          <WhatsAppIcon className="h-4 w-4" />
          تواصل مع العميل واتساب
        </a>
      </div>

      <div className="block-card p-5">
        <h2 className="font-display text-xl font-extrabold">القطع</h2>
        <ul className="mt-3 divide-y-2 divide-dashed divide-ink/10">
          {order.order_items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
              <span>{item.product_name} — {item.color} / {item.size} × {item.quantity}</span>
              <span className="shrink-0 font-bold">{item.unit_price * item.quantity} ج.م</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t-[3px] border-ink pt-3 text-sm">
          <p className="flex justify-between"><span>المنتجات</span><span>{order.subtotal} ج.م</span></p>
          <p className="flex justify-between"><span>الشحن</span><span>{order.shipping_fee} ج.م</span></p>
          <p className="flex justify-between text-lg font-extrabold"><span>الإجمالي</span><span className="text-brand">{order.total} ج.م</span></p>
        </div>
      </div>

      {order.payment_method === 'VODAFONE_CASH' && (
        <div className="block-card p-5">
          <h2 className="font-display text-xl font-extrabold">إثبات التحويل</h2>
          {proofUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={proofUrl} alt="إثبات التحويل" className="mt-3 max-h-96 rounded-xl border-[3px] border-ink" />
          ) : (
            <p className="mt-2 text-sm text-muted">مفيش إثبات مرفوع أو تعذر تحميله.</p>
          )}
        </div>
      )}
    </section>
  )
}

export default function AdminOrderDetailPage() {
  return (
    <Suspense fallback={<div className="block-card-flat h-48 animate-pulse bg-brand-soft/60" />}>
      <OrderDetailContent />
    </Suspense>
  )
}
