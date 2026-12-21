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

من **SQL Editor** نفذ الملفات دي بالترتيب (كلها idempotent تقريبًا لكن الترتيب مهم):

1. `supabase/migrations/20261221000000_init.sql` (الجداول + RLS + buckets + دالة الطلب).
2. `supabase/migrations/20261222000000_review_fixes.sql` (إرجاع المخزون عند الإلغاء + حدود رفع الإثبات).
3. `supabase/migrations/20261223000000_hardening.sql` (حماية المنتجات المخفية + rate limit + تحقق الموبايل والإثبات).
4. `supabase/migrations/20261223000001_advisor_fixes.sql` (indexes ناقصة + إقفال دالة الـ trigger).
5. `supabase/migrations/20261224000000_wallet_toggle.sql` (إقفال/فتح الدفع بفودافون كاش من الإعدادات).
6. `supabase/seed.sql` (منتجات وأقسام ومحافظات تجريبية).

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

> الكود فيه بالفعل `@vercel/analytics` و`@vercel/speed-insights` في `app/layout.tsx`، فمحتاج بس تفعّلهم من لوحة Vercel (الخطوة الجاية).

## 5) المراقبة (Monitoring) — كلها مجانية

1. **Vercel Analytics**: من المشروع في Vercel → تبويب **Analytics** → **Enable**. هتشوف الزيارات، الصفحات الأكثر مشاهدة، والمصادر. (الكود جاهز.)
2. **Vercel Speed Insights**: نفس المكان → **Speed Insights** → **Enable**. بيقيس Core Web Vitals (LCP, INP, CLS) لكل صفحة.
3. **اللوجز**: Project → **Logs** (طلبات السيرفر والأخطاء)، وSupabase Dashboard → **Logs** (API / Postgres / Auth / Storage) لمشاكل قاعدة البيانات والرفع.
4. **مراقبة توقف الموقع (اختياري)**: اعمل حساب مجاني على UptimeRobot أو Better Stack وحط الدومين — هيبعتلك إيميل لو الموقع وقع.
5. **أخطاء الـ JS (اختياري)**: Sentry فيه خطة مجانية؛ لو عايزه أضيف لك التكامل لما تعمل الحساب وتحط الـ DSN.

## 6) بعد النشر

- ادخل `/admin/settings` وحدّث: اسم المتجر، رقم الواتساب، ورقم فودافون كاش.
- جرّب طلب تجريبي من المتجر وتأكد إنه ظهر في `/admin/orders`.
- راجع `/admin/shipping` وظبط سعر الشحن لكل محافظة.

## ملاحظات

- الدفع عند الاستلام / فودافون كاش: الطلب بيتسجل في الموقع وبيوصلك إشعار عبر
  لينك الواتساب المولّد من صفحة النجاح وصفحة تفاصيل الطلب في لوحة الأدمن.
- ما تحتاجش كارت بنكي: الخطتين المجانيين كفاية لمتجر صغير.
