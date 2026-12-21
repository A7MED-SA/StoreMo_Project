'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { ORDER_STATUSES, STATUS_CLASSES, STATUS_LABELS } from '@/lib/order-status'
import { listOrders, updateOrderStatus } from '@/lib/services/order-service'
import type { Order, OrderStatus } from '@/lib/types'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filter, setFilter] = useState<'ALL' | OrderStatus>('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    listOrders(filter === 'ALL' ? undefined : filter)
      .then(setOrders)
      .catch(() => setError('مش قدرنا نحمّل الطلبات.'))
      .finally(() => setLoading(false))
  }, [filter])

  useEffect(load, [load])

  async function changeStatus(order: Order, status: OrderStatus) {
    try {
      await updateOrderStatus(order.id, status)
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)))
    } catch {
      setError('فشل تحديث حالة الطلب.')
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">الطلبات</h1>
        <span className="chip bg-white">{orders.length} طلب</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('ALL')}
          className={`rounded-full border-[3px] border-ink px-4 py-1.5 text-sm font-extrabold transition-colors ${
            filter === 'ALL' ? 'bg-brand text-white' : 'bg-white hover:bg-brand-soft'
          }`}
        >
          الكل
        </button>
        {ORDER_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border-[3px] border-ink px-4 py-1.5 text-sm font-extrabold transition-colors ${
              filter === s ? 'bg-brand text-white' : 'bg-white hover:bg-brand-soft'
            }`}
          >
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
      {loading && <p className="mt-6 text-muted">بيحمّل…</p>}
      {!loading && orders.length === 0 && (
        <div className="block-card-flat mt-6 p-8 text-center text-muted">مفيش طلبات.</div>
      )}

      <div className="mt-6 space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="block-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link href={`/admin/orders/${order.id}`} className="font-display text-lg font-extrabold text-brand hover:underline">
                  {order.order_number}
                </Link>
                <p className="text-sm text-muted">
                  {order.customer_name} · {order.phone} · {order.governorate}
                </p>
                <p className="text-xs text-muted">{new Date(order.created_at).toLocaleString('ar-EG')}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg font-extrabold">{order.total} ج.م</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_CLASSES[order.status]}`}>
                  {STATUS_LABELS[order.status]}
                </span>
                <select
                  value={order.status}
                  onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                  aria-label={`تغيير حالة الطلب ${order.order_number}`}
                  className="rounded-xl border-[3px] border-ink bg-white px-2 py-1 text-sm font-bold"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
