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
import type { Category, Product } from '@/lib/types'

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

  const field = 'w-full rounded-xl border border-brand/20 bg-white px-4 py-2.5 focus:border-brand focus:outline-none'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          الاسم
          <input value={name} onChange={(e) => setName(e.target.value)} required className={`mt-1 ${field}`} />
        </label>
        <label className="block text-sm font-semibold">
          Slug (لاتيني)
          <input value={slug} onChange={(e) => setSlug(e.target.value)} required dir="ltr" className={`mt-1 ${field}`} />
        </label>
        <label className="block text-sm font-semibold">
          السعر (ج.م)
          <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required className={`mt-1 ${field}`} />
        </label>
        <label className="block text-sm font-semibold">
          القسم
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={`mt-1 ${field}`}>
            <option value="">بدون قسم</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </div>

      <label className="block text-sm font-semibold">
        الوصف
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={`mt-1 ${field}`} />
      </label>

      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        ظاهر في المتجر
      </label>

      <div>
        <p className="text-sm font-semibold">الصور</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {images.map((url) => (
            <div key={url} className="relative h-20 w-16 overflow-hidden rounded-lg border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((u) => u !== url))}
                className="absolute top-0 left-0 bg-red-600 px-1 text-xs text-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple onChange={(e) => handleImages(e.target.files)} className="mt-2 text-sm" />
      </div>

      <div>
        <p className="text-sm font-semibold">المتغيرات (لون / مقاس / مخزون)</p>
        <div className="mt-2 space-y-2">
          {variants.map((v, i) => (
            <div key={i} className="flex gap-2">
              <input value={v.color} onChange={(e) => updateVariant(i, { color: e.target.value })} placeholder="اللون" className={field} />
              <input value={v.size} onChange={(e) => updateVariant(i, { size: e.target.value })} placeholder="المقاس" className={field} />
              <input type="number" min="0" value={v.stock} onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })} placeholder="المخزون" className={`${field} max-w-28`} />
              <button type="button" onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))} className="px-2 text-red-600">×</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setVariants((prev) => [...prev, { color: '', size: '', stock: 0 }])} className="mt-2 text-sm font-semibold text-brand">
          + أضف متغير
        </button>
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      <button disabled={saving} className="rounded-full bg-brand px-8 py-3 font-bold text-white disabled:opacity-50">
        {saving ? 'بيتحفظ…' : 'حفظ المنتج'}
      </button>
    </form>
  )
}
