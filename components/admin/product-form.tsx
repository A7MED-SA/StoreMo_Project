'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  replaceImages,
  replaceVariants,
  saveProduct,
  uploadProductImage,
  type VariantInput,
} from '@/lib/services/admin-product-service'
import { listCategories } from '@/lib/services/product-service'
import { normalizeSlug } from '@/lib/domain/slug'
import type { Category, Product } from '@/lib/types'
import { PlusIcon, TrashIcon, UploadIcon } from '@/components/icons'

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [name, setName] = useState(product?.name ?? '')
  const [slug, setSlug] = useState(product?.slug ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState(String(product?.price ?? ''))
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '')
  const [active, setActive] = useState(product?.is_active ?? true)
  const [images, setImages] = useState<string[]>(product?.product_images.map((i) => i.url) ?? [])
  const [variants, setVariants] = useState<VariantInput[]>(
    product?.product_variants.map((v) => ({ color: v.color, size: v.size, stock: v.stock })) ?? [
      { color: '', size: '', stock: 0 },
    ],
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listCategories().then(setCategories).catch(() => undefined)
  }, [])

  function updateVariant(index: number, patch: Partial<VariantInput>) {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : v)))
  }

  async function handleImages(files: FileList | null) {
    if (!files?.length) return
    try {
      const urls = await Promise.all([...files].map(uploadProductImage))
      setImages((prev) => [...prev, ...urls])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع الصورة.')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const cleanVariants = variants.filter((v) => v.color.trim() && v.size.trim())
    if (!name.trim() || !slug.trim() || !price) return setError('اكمل الاسم والـ slug والسعر.')
    if (cleanVariants.length === 0) return setError('ضيف متغير واحد على الأقل (لون/مقاس).')

    setSaving(true)
    try {
      const id = await saveProduct({
        id: product?.id,
        name: name.trim(),
        slug: slug.trim(),
        description,
        price: Number(price),
        category_id: categoryId || null,
        is_active: active,
      })
      await replaceImages(id, images)
      await replaceVariants(id, cleanVariants)
      router.push('/admin/products')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحفظ.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      <div className="block-card p-5">
        <h2 className="font-display text-xl font-extrabold">البيانات الأساسية</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-name" className="mb-1.5 block text-sm font-extrabold">الاسم</label>
            <input id="p-name" value={name} onChange={(e) => setName(e.target.value)} required className="field" />
          </div>
          <div>
            <label htmlFor="p-slug" className="mb-1.5 block text-sm font-extrabold">
              Slug <span className="font-normal text-muted">(لاتيني)</span>
            </label>
            <input id="p-slug" value={slug} onChange={(e) => setSlug(normalizeSlug(e.target.value))} required dir="ltr" className="field text-left" />
          </div>
          <div>
            <label htmlFor="p-price" className="mb-1.5 block text-sm font-extrabold">السعر (ج.م)</label>
            <input id="p-price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required className="field" />
          </div>
          <div>
            <label htmlFor="p-category" className="mb-1.5 block text-sm font-extrabold">القسم</label>
            <select id="p-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="field">
              <option value="">بدون قسم</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-description" className="mb-1.5 block text-sm font-extrabold">الوصف</label>
            <textarea id="p-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="field" />
          </div>
        </div>
        <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 rounded-full border-[3px] border-ink bg-white px-4 py-2 text-sm font-extrabold">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-5 w-5 accent-[#6c2bd9]" />
          ظاهر في المتجر
        </label>
      </div>

      <div className="block-card p-5">
        <h2 className="font-display text-xl font-extrabold">الصور</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((url) => (
            <div key={url} className="relative h-24 w-20 overflow-hidden rounded-lg border-[3px] border-ink bg-sky">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((u) => u !== url))}
                aria-label="حذف الصورة"
                className="absolute top-0 left-0 grid h-6 w-6 place-items-center bg-red-600 text-white"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {images.length === 0 && <p className="text-sm text-muted">مفيش صور لسه.</p>}
        </div>
        <label className="btn-ghost mt-3 cursor-pointer py-2 text-sm">
          <UploadIcon className="h-4 w-4" />
          رفع صور
          <input type="file" accept="image/*" multiple onChange={(e) => handleImages(e.target.files)} className="sr-only" />
        </label>
      </div>

      <div className="block-card p-5">
        <h2 className="font-display text-xl font-extrabold">المتغيرات</h2>
        <p className="mt-1 text-sm text-muted">لون / مقاس / مخزون لكل متغير.</p>
        <div className="mt-3 space-y-2">
          {variants.map((v, i) => (
            <div key={i} className="flex flex-wrap items-end gap-2 rounded-2xl bg-brand-soft/50 p-2 sm:flex-nowrap">
              <input
                value={v.color}
                onChange={(e) => updateVariant(i, { color: e.target.value })}
                placeholder="اللون"
                aria-label="اللون"
                className="field min-w-24 flex-1 py-2"
              />
              <input
                value={v.size}
                onChange={(e) => updateVariant(i, { size: e.target.value })}
                placeholder="المقاس"
                aria-label="المقاس"
                className="field min-w-20 flex-1 py-2"
              />
              <input
                type="number"
                min="0"
                value={v.stock}
                onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })}
                placeholder="المخزون"
                aria-label="المخزون"
                className="field w-24 py-2"
              />
              <button
                type="button"
                onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))}
                aria-label="حذف المتغير"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-[3px] border-ink bg-white text-red-600 hover:bg-red-50"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setVariants((prev) => [...prev, { color: '', size: '', stock: 0 }])}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand hover:underline"
        >
          <PlusIcon className="h-4 w-4" />
          أضف متغير
        </button>
      </div>

      {error && <p className="rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <button disabled={saving} className="btn-primary disabled:opacity-50">
          {saving ? 'بيتحفظ…' : 'حفظ المنتج'}
        </button>
        <button type="button" onClick={() => router.push('/admin/products')} className="btn-ghost">
          إلغاء
        </button>
      </div>
    </form>
  )
}
