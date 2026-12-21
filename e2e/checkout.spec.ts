import { test, expect } from '@playwright/test'

const backendReady = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
)

test.describe('إتمام طلب من المتجر', () => {
  test.skip(!backendReady, 'يتطلب مشروع Supabase مضبوط في .env.local (شوف DEPLOY.md)')

  test('من المنتج → السلة → الدفع → صفحة النجاح', async ({ page }) => {
    // افتح المتجر واختار أول منتج
    await page.goto('/products')
    await page.locator('a[href^="/products/"]').first().click()

    // اختار لون/مقاس (بيتحددوا تلقائيًا أول مرة) وأضف للسلة
    await page.getByRole('button', { name: 'أضف للسلة' }).click()
    await page.getByRole('button', { name: 'روح للسلة' }).click()

    // من السلة للـ checkout
    await page.getByRole('link', { name: /إتمام الطلب|الدفع|Checkout/ }).click()

    // املأ بيانات العميل
    await page.getByPlaceholder('الاسم بالكامل').fill('عميل تجريبي')
    await page.getByPlaceholder('رقم الموبايل / واتساب').fill('01000000000')
    await page.locator('select').selectOption({ index: 1 })
    await page.getByPlaceholder('العنوان بالتفصيل').fill('القاهرة، شارع تجريبي ١')
    await page.getByRole('button', { name: 'تأكيد الطلب' }).click()

    // صفحة النجاح فيها رقم الطلب
    await expect(page).toHaveURL(/\/order-success/)
    await expect(page.getByText(/SM-/)).toBeVisible()
  })
})
