import Link from 'next/link'
import { CashIcon, TruckIcon, WhatsAppIcon, WalletIcon } from '@/components/icons'

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-[3px] border-ink bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-3xl font-extrabold">
              Store<span className="text-lime">Mo</span>
            </p>
            <p className="mt-2 max-w-sm text-sm text-paper/70">
              ملابس شبابية بألوان حياتك. اختار القطعة، اللون والمقاس، واطلب لحد باب البيت.
            </p>
          </div>

          <nav className="flex flex-col gap-2 text-sm font-bold">
            <span className="mb-1 text-xs font-extrabold uppercase tracking-widest text-paper/50">الموقع</span>
            <Link href="/" className="hover:text-lime">الرئيسية</Link>
            <Link href="/products" className="hover:text-lime">المنتجات</Link>
            <Link href="/cart" className="hover:text-lime">السلة</Link>
            <Link href="/admin/login" className="hover:text-lime">دخول الأدمن</Link>
          </nav>

          <div className="flex flex-col gap-2 text-sm font-bold">
            <span className="mb-1 text-xs font-extrabold uppercase tracking-widest text-paper/50">الدفع والشحن</span>
            <span className="flex items-center gap-2"><CashIcon className="h-4 w-4 text-butter" /> الدفع عند الاستلام</span>
            <span className="flex items-center gap-2"><WalletIcon className="h-4 w-4 text-pink" /> فودافون كاش</span>
            <span className="flex items-center gap-2"><TruckIcon className="h-4 w-4 text-sky" /> شحن لكل محافظات مصر</span>
            <span className="flex items-center gap-2"><WhatsAppIcon className="h-4 w-4 text-wa" /> تأكيد الطلب على واتساب</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-paper/20 pt-5 text-xs text-paper/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© Store Mo — كل الحقوق محفوظة.</p>
          <p>صُنع بحب في مصر 🇪🇬</p>
        </div>
      </div>
    </footer>
  )
}
