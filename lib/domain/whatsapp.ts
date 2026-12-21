export type OrderWhatsAppInput = {
  order_number: string
  customer_name: string
  governorate: string
  address: string
  payment_method: 'COD' | 'VODAFONE_CASH'
  total: number
  items: {
    product_name: string
    color: string
    size: string
    quantity: number
    unit_price: number
  }[]
}

export function waLink(phone: string, message: string): string {
  const normalized = phone.replace(/\D/g, '')
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

export function buildOrderWhatsAppMessage(order: OrderWhatsAppInput): string {
  const lines = order.items.map(
    (item) =>
      `• ${item.product_name} (${item.color} / ${item.size}) × ${item.quantity} = ${item.unit_price * item.quantity} ج.م`,
  )

  return [
    `طلب جديد رقم ${order.order_number}`,
    `الاسم: ${order.customer_name}`,
    `المحافظة: ${order.governorate}`,
    `العنوان: ${order.address}`,
    `الدفع: ${order.payment_method === 'COD' ? 'عند الاستلام' : 'فودافون كاش'}`,
    '',
    ...lines,
    '',
    `الإجمالي: ${order.total} ج.م`,
  ].join('\n')
}
