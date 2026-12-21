export type ProductImage = {
  id: string
  product_id: string
  url: string
  sort_order: number
}

export type ProductVariant = {
  id: string
  product_id: string
  color: string
  size: string
  stock: number
}

export type Product = {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  category_id: string | null
  is_active: boolean
  created_at: string
  product_images: ProductImage[]
  product_variants: ProductVariant[]
}

export type Category = {
  id: string
  name: string
  slug: string
}

export type ShippingRate = {
  governorate: string
  fee: number
}

export type StoreSettings = {
  store_name: string
  whatsapp_number: string
  vodafone_cash_number: string
  vodafone_cash_enabled: boolean
}

export type PaymentMethod = 'COD' | 'VODAFONE_CASH'

export type OrderStatus = 'NEW' | 'CONTACTED' | 'SHIPPED' | 'COMPLETED' | 'CANCELLED'

export type OrderItem = {
  id: string
  order_id: string
  product_id: string
  variant_id: string
  product_name: string
  color: string
  size: string
  unit_price: number
  quantity: number
}

export type Order = {
  id: string
  order_number: string
  customer_name: string
  phone: string
  governorate: string
  address: string
  notes: string | null
  payment_method: PaymentMethod
  payment_proof_url: string | null
  subtotal: number
  shipping_fee: number
  total: number
  status: OrderStatus
  created_at: string
  order_items: OrderItem[]
}

export type CreateOrderInput = {
  customer_name: string
  phone: string
  governorate: string
  address: string
  notes?: string
  payment_method: PaymentMethod
  payment_proof_url?: string
  items: { variant_id: string; quantity: number }[]
}

export type CreateOrderResult = {
  order_id: string
  order_number: string
  total: number
}

export type CartItem = {
  variantId: string
  productId: string
  name: string
  color: string
  size: string
  unit_price: number
  quantity: number
  image?: string
}
