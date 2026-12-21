# نشر Store Mo (بدون تكلفة)

المشروع محتاج خدمتين مجانيتين: **Supabase** (قاعدة البيانات والتخزين) و**Vercel**
(استضافة الموقع).

## 1) مشروع Supabase

1. اعمل حساب على <https://supabase.com> ثم **New project** (الخطة المجانية).
2. اختار اسم المشروع وكلمة سر لقاعدة البيانات واحفظها.
3. من **Project Settings → API** خد:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY` (سري، ما يتنشرش في المتصفح)

## 2) تطبيق السكيما والبيانات

من **SQL Editor** نفذ بالترتيب:

1. محتوى `supabase/migrations/20261221000000_init.sql` (الجداول + RLS + buckets + دالة الطلب).
2. محتوى `supabase/seed.sql` (منتجات وأقسام ومحافظات تجريبية).

> الـ migration بتنشئ بنفسها الـ buckets: `product-images` (عام للقراءة) و
> `payment-proofs` (خاص). لو ظهرت مشكلة، اعملهم يدويًا من **Storage**.

بعد كده عدّل منتجاتك ومحافظات الشحن من لوحة الأدمن، أو غير بيانات الـ seed مباشرة.

## 3) حساب الأدمن

1. من **Authentication → Users → Add user**: اكتب إيميل وباسورد للأدمن.
2. انسخ `user id` الجديد ونفذه في SQL Editor:

```sql
insert into admin_users (user_id) values ('<user-uuid>');
```

بعدها تقدر تدخل من `/admin/login`.

## 4) النشر على Vercel

1. ارفع المشروع على GitHub.
2. من <https://vercel.com> اعمل **Add New → Project** واختار الريبو.
3. في **Environment Variables** ضيف:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (لو هتستخدمه)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (رقم الواتساب بصيغة دولية بدون +)
4. اضغط **Deploy**. وبعد ما يخلص، المتجر شغال على الدومين المجاني `*.vercel.app`.

## 5) بعد النشر

- ادخل `/admin/settings` وحدّث: اسم المتجر، رقم الواتساب، ورقم فودافون كاش.
- جرّب طلب تجريبي من المتجر وتأكد إنه ظهر في `/admin/orders`.
- راجع `/admin/shipping` وظبط سعر الشحن لكل محافظة.

## ملاحظات

- الدفع عند الاستلام / فودافون كاش: الطلب بيتسجل في الموقع وبيوصلك إشعار عبر
  لينك الواتساب المولّد من صفحة النجاح وصفحة تفاصيل الطلب في لوحة الأدمن.
- ما تحتاجش كارت بنكي: الخطتين المجانيين كفاية لمتجر صغير.
