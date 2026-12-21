# Store Mo 🛍️

متجر ملابس أونلاين بواجهة عربية (RTL): عرض المنتجات والفلترة، سلة، إتمام طلب
(دفع عند الاستلام أو فودافون كاش بإثبات تحويل)، شحن حسب المحافظة، صفحة نجاح
بلينك واتساب، ولوحة تحكم كاملة للأدمن (الطلبات، المنتجات، الشحن، الإعدادات).

## التقنيات

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Supabase (PostgreSQL + RLS + Storage + Auth للأدمن)
- Zustand (سلة مشتريات محفوظة محليًا) و Vitest للاختبارات

## التشغيل المحلي

```bash
npm install
cp .env.example .env.local   # واملأ قيم Supabase (شوف DEPLOY.md)
npm run dev                 # http://localhost:3000
```

## الاختبارات

```bash
npm test          # اختبارات الوحدة (Vitest)
npm run build     # فحص TypeScript + بناء الإنتاج
npx playwright test  # E2E (يتطلب Supabase مضبوط)
```

## البنية

```
app/            صفحات المتجر ولوحة الأدمن (app/admin)
components/     مكونات الواجهة (متجر + admin)
lib/
  services/     طبقة الوصول للبيانات (عبر Supabase)
  domain/       منطق الإجماليات ورسائل واتساب
  store/        حالة السلة (Zustand)
  supabase/     عملاء المتصفح والسيرفر
supabase/
  migrations/   السكيما + RLS + دالة create_order
  seed.sql      بيانات تجريبية
proxy.ts        حماية مسارات لوحة الأدمن وتحديث الجلسة
```

## الأدمن

ادخل من `/admin/login` بحساب أنشأته في Supabase (شوف DEPLOY.md).

## النشر

اتبع `DEPLOY.md` خطوة بخطوة (Supabase مجاني + Vercel مجاني).
