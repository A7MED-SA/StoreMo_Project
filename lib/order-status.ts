import type { OrderStatus } from './types'

export const ORDER_STATUSES: OrderStatus[] = ['NEW', 'CONTACTED', 'SHIPPED', 'COMPLETED', 'CANCELLED']

export const STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: 'جديد',
  CONTACTED: 'تم التواصل',
  SHIPPED: 'تم الشحن',
  COMPLETED: 'مكتمل',
  CANCELLED: 'ملغي',
}

export const STATUS_CLASSES: Record<OrderStatus, string> = {
  NEW: 'bg-blue-100 text-blue-700',
  CONTACTED: 'bg-amber-100 text-amber-700',
  SHIPPED: 'bg-purple-100 text-purple-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}
