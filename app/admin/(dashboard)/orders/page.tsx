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
      <h1 className="text-2xl font-extrabold">الطلبات</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('ALL')}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${filter === 'ALL' ? 'border-brand bg-brand text-white' : 'border-brand/20 bg-white'}`}
        >
          الكل
        </button>
        {ORDER_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${filter === s ? 'border-brand bg-brand text-white' : 'border-brand/20 bg-white'}`}
          >
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-red-600">{error}</p>}
      {loading && <p className="mt-6 text-muted">بيحمّل…</p>}
      {!loading && orders.length === 0 && <p className="mt-6 text-muted">مفيش طلبات.</p>}

      <div className="mt-6 space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="rounded-2xl bg-white p-4 ring-1 ring-brand/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link href={`/admin/orders/${order.id}`} className="font-extrabold text-brand hover:underline">
                  {order.order_number}
                </Link>
                <p className="text-sm text-muted">
                  {order.customer_name} · {order.phone} · {order.governorate}
                </p>
                <p className="text-xs text-muted">{new Date(order.created_at).toLocaleString('ar-EG')}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-extrabold">{order.total} ج.م</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_CLASSES[order.status]}`}>
                  {STATUS_LABELS[order.status]}
                </span>
                <select
                  value={order.status}
                  onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                  className="rounded-xl border border-brand/20 bg-white px-2 py-1 text-sm"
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
