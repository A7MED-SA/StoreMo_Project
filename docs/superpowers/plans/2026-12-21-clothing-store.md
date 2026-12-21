# متجر ملابس أونلاين — خطة التنفيذ

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** بناء متجر ملابس عربي RTL كامل: كتالوج، سلة، checkout بدفع COD/فودافون كاش، طلبات متخزنة في Supabase، واتساب من الطلب، ولوحة تحكم للأدمن.

**Architecture:** Next.js App Router (TypeScript) + Tailwind، وSupabase كـ BaaS (Postgres + RLS + Storage + Auth). كل الوصول للبيانات عبر `lib/services/*` معزول عن المكونات. الطلبات تُنشأ عبر دالة RPC واحدة `create_order` تحسب الإجماليات وتخصم المخزون في المعاملة.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, Supabase JS, Zustand (السلة), Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-21-clothing-store-design.md`

## Global Constraints

- اللغة عربية RTL في كل الواجهات: `<html lang="ar" dir="rtl">`.
- تكلفة تشغيل صفر: Supabase Free + Vercel Free.
- ممنوع استدعاء Supabase مباشرة من المكونات — من `lib/services/` فقط.
- حساب الإجماليات والمخزون في السيرفر (RPC) وليس في العميل.
- `payment_method` ∈ `COD | VODAFONE_CASH`، `status` ∈ `NEW | CONTACTED | SHIPPED | COMPLETED | CANCELLED`.
- لا بيانات حساسة في git: `.env.local` متجاهَل.
- كل مهمة تنتهي باختبار ناجح و commit.

## Review Focus

- **الطلب بإجمالي مزوّر:** عميل يعدل محتوى الطلب في المتصفح — لازم RPC يحسب السعر من قاعدة البيانات ويتجاهل أي سعر مرسل.
- **الطلب بعد نفاد المخزون:** آخر قطعة يشتريها شخصان في نفس الوقت — لازم التحقق والخصم داخل معاملة واحدة.
- **عدم تسريب الطلبات:** الزائر لا يجب أن يقرأ أي طلب أو إثبات تحويل مهما حاول.
- **المحافظة غير المغطاة:** محافظة بدون سعر شحن أو نص فارغ — لازم رسالة واضحة ورفض الطلب.
- **الوصول للوحة التحكم:** مستخدم عادي مسجّل يجب أن يُرفض من الـ admin routes وRLS.

---

### Task 1: Scaffold المشروع والأدوات

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `.env.example`

**Interfaces:**
- Produces: مشروع Next.js شغال + Tailwind + Vitest جاهز للاختبارات.

- [ ] **Step 1:** إنشاء المشروع (تحقق من أحدث إصدار عبر Context7 أثناء التنفيذ):
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*" --use-npm
npm i @supabase/supabase-js zustand
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```
- [ ] **Step 2:** إعداد RTL في `app/layout.tsx` مع خط عربي (مثل Cairo/Tajawal عبر `next/font/google`) و `<html lang="ar" dir="rtl">`.
- [ ] **Step 3:** إضافة `vitest.config.ts` مع `environment: 'jsdom'` و`setupFiles: ['./vitest.setup.ts']` و`vitest.setup.ts` يستورد `@testing-library/jest-dom`.
- [ ] **Step 4:** إضافة سكربتات `package.json`: `"test": "vitest run"`, `"test:watch": "vitest"`.
- [ ] **Step 5:** `.env.example`:
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_WHATSAPP_NUMBER=
```
- [ ] **Step 6:** تشغيل `npm run build` و `npm run test` (بدون اختبارات) للتأكد أن كل شيء سليم، ثم:
```bash
git add -A && git commit -m "chore: scaffold next.js app with tailwind and vitest"
```

---

### Task 2: سكيما قاعدة البيانات + RLS + RPC إنشاء الطلب

**Files:**
- Create: `supabase/migrations/20261221000000_init.sql`, `supabase/seed.sql`

**Interfaces:**
- Produces: الجداول `categories, products, product_images, product_variants, orders, order_items, shipping_rates, admin_users, store_settings` و RPC `create_order(p_payload jsonb) returns jsonb` ترجع `{ order_id, order_number, total }`.

- [ ] **Step 1:** كتابة السكيما:
```sql
create extension if not exists pgcrypto;
create sequence if not exists order_seq;

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  category_id uuid references categories(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  sort_order int not null default 0
);

create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  color text not null,
  size text not null,
  stock int not null default 0 check (stock >= 0),
  unique (product_id, color, size)
);

create table shipping_rates (
  governorate text primary key,
  fee numeric(10,2) not null check (fee >= 0)
);

create table store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Store Mo',
  whatsapp_number text not null default '',
  vodafone_cash_number text not null default ''
);

create table admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('SM-' || lpad(nextval('order_seq')::text, 5, '0')),
  customer_name text not null,
  phone text not null,
  governorate text not null,
  address text not null,
  notes text,
  payment_method text not null check (payment_method in ('COD','VODAFONE_CASH')),
  payment_proof_url text,
  subtotal numeric(10,2) not null,
  shipping_fee numeric(10,2) not null,
  total numeric(10,2) not null,
  status text not null default 'NEW' check (status in ('NEW','CONTACTED','SHIPPED','COMPLETED','CANCELLED')),
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null,
  variant_id uuid not null,
  product_name text not null,
  color text not null,
  size text not null,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);

alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table shipping_rates enable row level security;
alter table store_settings enable row level security;
alter table admin_users enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "public read categories" on categories for select using (true);
create policy "public read active products" on products for select using (is_active or exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "public read images" on product_images for select using (true);
create policy "public read variants" on product_variants for select using (true);
create policy "public read shipping" on shipping_rates for select using (true);
create policy "public read settings" on store_settings for select using (true);

create policy "admin all categories" on categories for all using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all products" on products for all using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all images" on product_images for all using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all variants" on product_variants for all using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all shipping" on shipping_rates for all using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin all settings" on store_settings for all using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin read self" on admin_users for select using (user_id = auth.uid());
create policy "admin read orders" on orders for select using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin update orders" on orders for update using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
create policy "admin read order items" on order_items for select using (exists (select 1 from admin_users a where a.user_id = auth.uid()));
```
- [ ] **Step 2:** إضافة RPC إنشاء الطلب (security definer):
```sql
create or replace function create_order(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_variant product_variants%rowtype;
  v_product products%rowtype;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2);
  v_order orders%rowtype;
  v_qty int;
begin
  if coalesce(trim(p_payload->>'customer_name'),'') = ''
     or coalesce(trim(p_payload->>'phone'),'') = ''
     or coalesce(trim(p_payload->>'address'),'') = ''
     or coalesce(trim(p_payload->>'governorate'),'') = '' then
    raise exception 'MISSING_CUSTOMER_DATA';
  end if;
  if p_payload->>'payment_method' not in ('COD','VODAFONE_CASH') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;
  if jsonb_array_length(coalesce(p_payload->'items','[]'::jsonb)) = 0 then
    raise exception 'EMPTY_ORDER';
  end if;

  select fee into v_shipping from shipping_rates where governorate = p_payload->>'governorate';
  if v_shipping is null then
    raise exception 'UNSUPPORTED_GOVERNORATE';
  end if;

  insert into orders (customer_name, phone, governorate, address, notes,
                      payment_method, payment_proof_url, subtotal, shipping_fee, total)
  values (trim(p_payload->>'customer_name'), trim(p_payload->>'phone'),
          p_payload->>'governorate', trim(p_payload->>'address'), nullif(trim(p_payload->>'notes'),''),
          p_payload->>'payment_method', nullif(p_payload->>'payment_proof_url',''),
          0, v_shipping, v_shipping)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_payload->'items') loop
    v_qty := coalesce((v_item->>'quantity')::int, 0);
    if v_qty <= 0 then raise exception 'INVALID_QUANTITY'; end if;

    select * into v_variant from product_variants where id = (v_item->>'variant_id')::uuid for update;
    if not found then raise exception 'VARIANT_NOT_FOUND'; end if;
    if v_variant.stock < v_qty then raise exception 'OUT_OF_STOCK'; end if;

    select * into v_product from products where id = v_variant.product_id and is_active;
    if not found then raise exception 'PRODUCT_UNAVAILABLE'; end if;

    insert into order_items (order_id, product_id, variant_id, product_name, color, size, unit_price, quantity)
    values (v_order.id, v_product.id, v_variant.id, v_product.name, v_variant.color, v_variant.size, v_product.price, v_qty);

    update product_variants set stock = stock - v_qty where id = v_variant.id;
    v_subtotal := v_subtotal + v_product.price * v_qty;
  end loop;

  update orders set subtotal = v_subtotal, total = v_subtotal + v_shipping where id = v_order.id
  returning * into v_order;

  return jsonb_build_object('order_id', v_order.id, 'order_number', v_order.order_number, 'total', v_order.total);
end;
$$;

revoke all on function create_order(jsonb) from public;
grant execute on function create_order(jsonb) to anon, authenticated;
```
- [ ] **Step 3:** `supabase/seed.sql` بمحافظات مصر (القاهرة، الجيزة، الإسكندرية، …) وأقسام (تيشيرتات، بناطيل، …) ومنتج تجريبي بمتغيرات وصور placeholder و`store_settings` برقم واتساب تجريبي.
- [ ] **Step 4:** التحقق: `supabase db reset` (أو تطبيق SQL على مشروع Supabase مجاني) ثم:
```sql
select * from create_order('{"customer_name":"Test","phone":"010","address":"x","governorate":"القاهرة","payment_method":"COD","items":[{"variant_id":"<uuid>","quantity":1}]}');
```
المتوقع: يرجع `order_number` و`total` صحيح، والمخزون نقص 1.
- [ ] **Step 5:** Commit:
```bash
git add supabase && git commit -m "feat(db): schema, rls and create_order rpc"
```

---

### Task 3: إعداد Supabase والأنواع المشتركة

**Files:**
- Create: `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/types.ts`, `lib/env.ts`

**Interfaces:**
- Produces: `createBrowserClient()`, `createServerClient()`, والأنواع `Product, ProductVariant, Order, OrderItem, CartItem, ShippingRate, StoreSettings, OrderStatus` و`CreateOrderInput = { customer_name: string; phone: string; governorate: string; address: string; notes?: string; payment_method: 'COD' | 'VODAFONE_CASH'; payment_proof_url?: string; items: { variant_id: string; quantity: number }[] }`.

- [ ] **Step 1:** `lib/env.ts` يقرأ متغيرات البيئة ويرمي خطأ واضحًا لو ناقصة.
- [ ] **Step 2:** `lib/supabase/client.ts`:
```ts
import { createClient } from '@supabase/supabase-js'
import { env } from '@/lib/env'

export function createBrowserClient() {
  return createClient(env.supabaseUrl, env.supabaseAnonKey)
}
```
- [ ] **Step 3:** `lib/types.ts` بالأنواع المشتركة (Product مع `product_images` و`product_variants`، Order مع `order_items`).
- [ ] **Step 4:** `npm run build` ينجح، ثم commit.

---

### Task 4: أدوات الدومين (TDD)

**Files:**
- Create: `lib/domain/totals.ts`, `lib/domain/whatsapp.ts`, `lib/domain/whatsapp.test.ts`, `lib/domain/totals.test.ts`

**Interfaces:**
- Produces:
  - `cartSubtotal(items: CartItem[]): number`
  - `orderTotal(subtotal: number, shipping: number): number`
  - `buildOrderWhatsAppMessage(order: { order_number: string; customer_name: string; governorate: string; address: string; payment_method: 'COD' | 'VODAFONE_CASH'; total: number; items: { product_name: string; color: string; size: string; quantity: number; unit_price: number }[] }): string`
  - `waLink(phone: string, message: string): string`

- [ ] **Step 1:** اكتب الاختبار الفاشل:
```ts
import { describe, it, expect } from 'vitest'
import { cartSubtotal, orderTotal } from './totals'

describe('totals', () => {
  it('sums quantity * price', () => {
    expect(cartSubtotal([{ unit_price: 100, quantity: 2 } as any, { unit_price: 50, quantity: 1 } as any])).toBe(250)
  })
  it('handles empty cart', () => expect(cartSubtotal([])).toBe(0))
  it('adds shipping', () => expect(orderTotal(250, 30)).toBe(280))
})
```
- [ ] **Step 2:** شغّل `npm test` → FAIL (module not found).
- [ ] **Step 3:** نفّذ الدوال + اختبارات WhatsApp:
```ts
// whatsapp.ts
export function waLink(phone: string, message: string) {
  const normalized = phone.replace(/\D/g, '')
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}
export function buildOrderWhatsAppMessage(order: OrderWhatsAppInput) {
  const lines = order.items.map(i => `• ${i.product_name} (${i.color} / ${i.size}) × ${i.quantity} = ${i.unit_price * i.quantity} ج.م`)
  return [
    `طلب جديد رقم ${order.order_number}`,
    `الاسم: ${order.customer_name}`,
    `المحافظة: ${order.governorate}`,
    `العنوان: ${order.address}`,
    `الدفع: ${order.payment_method === 'COD' ? 'عند الاستلام' : 'فودافون كاش'}`,
    '', ...lines, '',
    `الإجمالي: ${order.total} ج.م`,
  ].join('\n')
}
```
اختبار المتوقع: الرسالة تحتوي رقم الطلب وكل قطعة والإجمالي، واللينك يبدأ بـ `https://wa.me/` والنص مُرمّز.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat(domain): totals and whatsapp helpers with tests`.

---

### Task 5: طبقة الخدمات

**Files:**
- Create: `lib/services/product-service.ts`, `lib/services/shipping-service.ts`, `lib/services/order-service.ts`, `lib/services/settings-service.ts`

**Interfaces:**
- Consumes: Task 3/4.
- Produces:
  - `listProducts(filters?: { category?: string; color?: string; size?: string; maxPrice?: number }): Promise<Product[]>`
  - `getProductBySlug(slug: string): Promise<Product | null>`
  - `listShippingRates(): Promise<ShippingRate[]>`
  - `getStoreSettings(): Promise<StoreSettings>`
  - `createOrder(input: CreateOrderInput): Promise<{ order_id: string; order_number: string; total: number }>`
  - `uploadPaymentProof(file: File): Promise<string>` (يرجع path في bucket `payment-proofs`)
  - `listOrders(status?: OrderStatus): Promise<Order[]>` (أدمن)
  - `updateOrderStatus(id: string, status: OrderStatus): Promise<void>` (أدمن)

- [ ] **Step 1:** تنفيذ `product-service` باستخدام `.from('products').select('*, product_images(*), product_variants(*)').eq('is_active', true)` مع الفلاتر.
- [ ] **Step 2:** تنفيذ `order-service.createOrder`:
```ts
const { data, error } = await supabase.rpc('create_order', { p_payload: input })
if (error) throw new Error(mapOrderError(error.message))
return data
```
مع `mapOrderError` يحوّل `OUT_OF_STOCK` → «القطعة دي خلصت من المخزون» و`UNSUPPORTED_GOVERNORATE` → «الشحن غير متاح للمحافظة دي».
- [ ] **Step 3:** `uploadPaymentProof` يرفع إلى `payment-proofs/${crypto.randomUUID()}-${file.name}` ويقبل `image/*` بحد أقصى 5MB فقط (تحقق في العميل)، ويرجع الـ path.
- [ ] **Step 4:** تنفيذ باقي الخدمات + اختبارات mock لـ `mapOrderError`.
- [ ] **Step 5:** `npm test` و`npm run build` ثم commit.

---

### Task 6: هيكل المتجر والكتالوج

**Files:**
- Create: `app/(store)/layout.tsx`, `components/store/Header.tsx`, `components/store/ProductCard.tsx`, `components/store/Filters.tsx`, `components/store/CartButton.tsx`, `app/(store)/page.tsx`

**Interfaces:**
- Consumes: `listProducts`, `Product`.

- [ ] **Step 1:** Header عربي RTL: اسم متجر من `store_settings`، لينك الرئيسية، أيقونة السلة بعدد العناصر.
- [ ] **Step 2:** `ProductCard` يعرض الصورة الأولى، الاسم، السعر، ونقطة "خصم/جديد" اختيارية.
- [ ] **Step 3:** `Filters` (قسم/لون/مقاس/أقصى سعر) كـ client component يحدّث `searchParams`.
- [ ] **Step 4:** الصفحة الرئيسية Server Component: تقرأ `searchParams` وتستدعي `listProducts` وتعرض grid + empty state.
- [ ] **Step 5:** تحقق يدوي بالتشغيل `npm run dev` مع بيانات seed، ثم commit.

---

### Task 7: صفحة المنتج واختيار المتغير

**Files:**
- Create: `app/(store)/product/[slug]/page.tsx`, `components/store/ProductGallery.tsx`, `components/store/VariantPicker.tsx`, `components/store/AddToCartButton.tsx`

**Interfaces:**
- Consumes: `getProductBySlug`.
- Produces: `VariantPicker` يختار `{ variantId, color, size }` مع تعطيل المقاسات الناقصة.

- [ ] **Step 1:** صفحة المنتج: معرض صور + الاسم + السعر + الوصف.
- [ ] **Step 2:** `VariantPicker`: أزرار ألوان، وبعد اختيار اللون تظهر المقاسات المتاحة فقط (`stock > 0`)، والمقاس الناقص معطّل.
- [ ] **Step 3:** `AddToCartButton` يضيف للعربة (Task 8) ويعرض toast "تمت الإضافة".
- [ ] **Step 4:** `generateMetadata` للـ SEO (title/description من المنتج).
- [ ] **Step 5:** commit.

---

### Task 8: السلة

**Files:**
- Create: `lib/store/cart.ts`, `lib/store/cart.test.ts`, `components/store/CartDrawer.tsx`, `app/(store)/cart/page.tsx`

**Interfaces:**
- Produces: `useCart` (Zustand persist): `items, addItem, removeItem, updateQty, clear, subtotal`. `CartItem = { variantId, productId, name, color, size, unit_price, quantity, image }`.

- [ ] **Step 1:** اختبار الفاشل لمنطق السلة (إضافة نفس المتغير تزود الكمية، حذف، تعديل كمية، صفر عند مسح السلة).
- [ ] **Step 2:** تنفيذ `useCart` مع `persist` في `localStorage` (key: `store-mo-cart`).
- [ ] **Step 3:** صفحة السلة: قائمة القطع، تعديل الكمية، حذف، الإجمالي، زرار "إتمام الطلب" → `/checkout`.
- [ ] **Step 4:** `npm test` → PASS ثم commit.

---

### Task 9: Checkout وإنشاء الطلب

**Files:**
- Create: `app/(store)/checkout/page.tsx`, `components/checkout/CheckoutForm.tsx`, `components/checkout/PaymentProofUpload.tsx`

**Interfaces:**
- Consumes: `useCart`, `listShippingRates`, `createOrder`, `uploadPaymentProof`.

- [ ] **Step 1:** فورم: الاسم، الهاتف، المحافظة (select من `shipping_rates`)، العنوان، ملاحظات، طريقة الدفع.
- [ ] **Step 2:** ملخص الطلب: subtotal + الشحن حسب المحافظة + total، ويتحدث مع تغيير المحافظة.
- [ ] **Step 3:** لو `VODAFONE_CASH`: عرض رقم فودافون كاش من الإعدادات + رفع صورة الإثبات (مطلوب قبل الإرسال).
- [ ] **Step 4:** زر الإرسال: تحقق من المدخلات → `createOrder` → `clear` السلة → `router.push('/order-success?number=...&total=...')`، والتعامل مع الأخطاء برسائل عربية (مخزون/محافظة/شبكة).
- [ ] **Step 5:** تجربة يدوية: طلب COD وطلب فودافون كاش مع صورة؛ ثم commit.

---

### Task 10: صفحة النجاح وواتساب

**Files:**
- Create: `app/(store)/order-success/page.tsx`, `components/store/WhatsAppOrderButton.tsx`

**Interfaces:**
- Consumes: رقم الطلب والإجمالي من `searchParams` + `waLink`/`buildOrderWhatsAppMessage`.

- [ ] **Step 1:** صفحة: "تم استلام طلبك" + رقم الطلب + خطوات (هنتواصل معاك على واتساب، الدفع...).
- [ ] **Step 2:** زر واتساب يفتح `wa.me` برسالة الطلب الجاهزة (من بيانات السلة قبل المسح أو من رقم الطلب).
- [ ] **Step 3:** commit.

---

### Task 11: مصادقة الأدمن وتأمين المسارات

**Files:**
- Create: `app/admin/layout.tsx`, `app/admin/login/page.tsx`, `middleware.ts`, `lib/supabase/server.ts`, `lib/auth.ts`

**Interfaces:**
- Produces: `requireAdmin()` (server) يرمي/يعيد redirect لو مش أدمن؛ `isAdmin(userId)`.

- [ ] **Step 1:** صفحة login (email/password) عبر `supabase.auth.signInWithPassword`.
- [ ] **Step 2:** `middleware.ts` يحمي `/admin/*` عدا `/admin/login` ويتحقق من الجلسة.
- [ ] **Step 3:** `app/admin/layout.tsx` يعرض sidebar عربي (الطلبات، المنتجات، الشحن) + logout، ويتحقق من `admin_users` عبر `requireAdmin`.
- [ ] **Step 4:** اختبار يدوي: زائر يُحوّل لـ login؛ مستخدم مسجل غير أدمن يُرفض؛ الأدمن يدخل.
- [ ] **Step 5:** commit.

---

### Task 12: لوحة تحكم الطلبات

**Files:**
- Create: `app/admin/orders/page.tsx`, `app/admin/orders/[id]/page.tsx`, `components/admin/OrderStatusBadge.tsx`, `components/admin/OrderStatusSelect.tsx`

**Interfaces:**
- Consumes: `listOrders`, `updateOrderStatus`.

- [ ] **Step 1:** قائمة الطلبات: رقم، اسم، هاتف، إجمالي، حالة، تاريخ + فلتر بالحالة.
- [ ] **Step 2:** صفحة تفاصيل: القطع، العنوان، طريقة الدفع، صورة الإثبات (رابط موقّع من bucket خاص)، تغيير الحالة، وزر "كلم العميل على واتساب".
- [ ] **Step 3:** إعادة التحقق بعد التحديث (`router.refresh()`).
- [ ] **Step 4:** commit.

---

### Task 13: إدارة المنتجات

**Files:**
- Create: `app/admin/products/page.tsx`, `app/admin/products/new/page.tsx`, `app/admin/products/[id]/page.tsx`, `components/admin/ProductForm.tsx`, `components/admin/VariantEditor.tsx`, `lib/services/admin-product-service.ts`

**Interfaces:**
- Produces: `createProduct`, `updateProduct`, `toggleActive`, `upsertVariant`, `deleteVariant`, `uploadProductImage`.

- [ ] **Step 1:** قائمة المنتجات مع صورة/سعر/عدد المتغيرات/حالة + زرار إضافة.
- [ ] **Step 2:** فورم المنتج: الاسم، slug يولّد تلقائيًا (مع إمكانية تعديل)، الوصف، السعر، القسم، الحالة، الصور.
- [ ] **Step 3:** `VariantEditor`: جدول لون/مقاس/مخزون مع إضافة/حذف صف.
- [ ] **Step 4:** الحفظ يتحقق من البيانات ويعرض الأخطاء، ثم commit.

---

### Task 14: إدارة الشحن والإعدادات

**Files:**
- Create: `app/admin/shipping/page.tsx`, `components/admin/ShippingRatesForm.tsx`, `lib/services/admin-shipping-service.ts`, `app/admin/settings/page.tsx`

**Interfaces:**
- Produces: `updateShippingRate`, `deleteShippingRate`, `addShippingRate`, `updateStoreSettings`.

- [ ] **Step 1:** جدول المحافظات القابلة للتعديل بسعر كل واحدة + إضافة/حذف.
- [ ] **Step 2:** صفحة الإعدادات: اسم المتجر، رقم واتساب، رقم فودافون كاش.
- [ ] **Step 3:** commit.

---

### Task 15: E2E ونشر

**Files:**
- Create: `e2e/checkout.spec.ts`, `playwright.config.ts`, `README.md`, `DEPLOY.md`

**Interfaces:**
- Consumes: كل ما سبق.

- [ ] **Step 1:** إعداد Playwright وتثبيت المتصفح.
- [ ] **Step 2:** اختبار: افتح المتجر → اختر منتج → اختر لون/مقاس → أضف للسلة → checkout → املأ البيانات → اطلب → صفحة النجاح ظهرت ورقم الطلب موجود.
- [ ] **Step 3:** `npx playwright test` → PASS.
- [ ] **Step 4:** `DEPLOY.md`: إنشاء مشروع Supabase، تطبيق الـ migrations وseed، إنشاء buckets (`product-images` عام للقراءة، `payment-proofs` خاص)، رفع `.env` على Vercel، والنشر.
- [ ] **Step 5:** `README.md` بالتشغيل المحلي والاختبارات.
- [ ] **Step 6:** commit نهائي.
