import { createBrowserClient } from '@/lib/supabase/client'
import type { CreateOrderInput, CreateOrderResult, Order, OrderStatus } from '@/lib/types'

const ERROR_MESSAGES: Record<string, string> = {
  OUT_OF_STOCK: 'القطعة دي خلصت من المخزون، حدّث الكمية أو اختار حاجة تانية.',
  UNSUPPORTED_GOVERNORATE: 'الشحن غير متاح للمحافظة دي.',
  MISSING_CUSTOMER_DATA: 'من فضلك كمل البيانات المطلوبة.',
  INVALID_PAYMENT_METHOD: 'اختار طريقة دفع صحيحة.',
  MISSING_PAYMENT_PROOF: 'ارفع صورة إثبات التحويل.',
  EMPTY_ORDER: 'السلة فاضية.',
  PRODUCT_UNAVAILABLE: 'المنتج ده غير متاح حاليًا.',
  VARIANT_NOT_FOUND: 'الاختيار اللي طلبته غير متاح.',
  INVALID_QUANTITY: 'الكمية غير صحيحة.',
  INVALID_PHONE: 'رقم الموبايل غير صحيح (مثال: 01012345678).',
  TOO_MANY_ORDERS: 'في طلبات كتير من نفس الرقم في وقت قصير، حاول بعد شوية.',
  INVALID_PAYMENT_PROOF: 'إثبات التحويل غير صالح، ارفع الصورة تاني.',
  WALLET_DISABLED: 'الدفع بفودافون كاش متوقف حاليًا، اختار الدفع عند الاستلام.',
}

export function mapOrderError(message: string): string {
  const key = Object.keys(ERROR_MESSAGES).find((code) => message.includes(code))
  return key ? ERROR_MESSAGES[key] : 'حصل خطأ، حاول تاني.'
}

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.rpc('create_order', { p_payload: input })

  if (error) throw new Error(mapOrderError(error.message))
  return data as CreateOrderResult
}

export async function uploadPaymentProof(file: File): Promise<string> {
  const supabase = createBrowserClient()
  const path = `${crypto.randomUUID()}-${file.name}`

  const { error } = await supabase.storage
    .from('payment-proofs')
    .upload(path, file, { upsert: false, contentType: file.type })

  if (error) throw new Error('فشل رفع إثبات التحويل، حاول تاني.')
  return path
}

export async function listOrders(status?: OrderStatus): Promise<Order[]> {
  const supabase = createBrowserClient()
  let query = supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as Order[]
}

export async function getOrder(id: string): Promise<Order | null> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as Order) ?? null
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const supabase = createBrowserClient()
  const { error } = await supabase.from('orders').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function getPaymentProofUrl(path: string): Promise<string | null> {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.storage
    .from('payment-proofs')
    .createSignedUrl(path, 60 * 60)

  if (error) return null
  return data?.signedUrl ?? null
}
