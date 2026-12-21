'use client'

import { useCallback, useEffect, useState } from 'react'
import { deleteCategory, listAllCategories, saveCategory } from '@/lib/services/category-service'
import { normalizeCategorySlug } from '@/lib/domain/category-slug'
import type { Category } from '@/lib/types'
import { PlusIcon } from '@/components/icons'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    listAllCategories()
      .then(setCategories)
      .catch(() => setError('مش قدرنا نحمّل الأقسام.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  function resetForm() {
    setName('')
    setSlug('')
    setEditingId(null)
  }

  function startEdit(category: Category) {
    setName(category.name)
    setSlug(category.slug)
    setEditingId(category.id)
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const cleanName = name.trim()
    const cleanSlug = normalizeCategorySlug(slug)
    if (!cleanName) return setError('اكتب اسم القسم.')
    if (!cleanSlug) return setError('الـ slug لازم حروف لاتينية أو أرقام.')

    setSaving(true)
    try {
      await saveCategory({ id: editingId ?? undefined, name: cleanName, slug: cleanSlug })
      resetForm()
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحفظ.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(category: Category) {
    if (!confirm(`حذف قسم "${category.name}"؟`)) return
    try {
      await deleteCategory(category.id)
      if (editingId === category.id) resetForm()
      setCategories((prev) => prev.filter((c) => c.id !== category.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحذف.')
    }
  }

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">الأقسام</h1>
      <p className="mt-1 text-muted">ضيف أو عدّل أو احذف أقسام المتجر.</p>

      {error && (
        <p className="mt-4 rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="block-card mt-6 p-5">
        <h2 className="font-display text-xl font-extrabold">{editingId ? 'تعديل قسم' : 'قسم جديد'}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-name" className="mb-1.5 block text-sm font-extrabold">الاسم</label>
            <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} required className="field" />
          </div>
          <div>
            <label htmlFor="c-slug" className="mb-1.5 block text-sm font-extrabold">
              Slug <span className="font-normal text-muted">(لاتيني)</span>
            </label>
            <input
              id="c-slug"
              value={slug}
              onChange={(e) => setSlug(normalizeCategorySlug(e.target.value))}
              required
              dir="ltr"
              className="field text-left"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button disabled={saving} className="btn-primary py-2 text-sm disabled:opacity-50">
            <PlusIcon className="h-4 w-4" />
            {saving ? 'بيتحفظ…' : editingId ? 'حفظ التعديل' : 'إضافة القسم'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn-ghost py-2 text-sm">
              إلغاء
            </button>
          )}
        </div>
      </form>

      {loading && <p className="mt-6 text-muted">بيحمّل…</p>}

      <div className="mt-6 space-y-3">
        {categories.map((category) => (
          <div key={category.id} className="block-card flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{category.name}</p>
              <p className="text-sm text-muted" dir="ltr">{category.slug}</p>
            </div>
            <button
              onClick={() => startEdit(category)}
              className="rounded-full border-[3px] border-ink bg-white px-3 py-1 text-sm font-bold hover:bg-brand-soft"
            >
              تعديل
            </button>
            <button onClick={() => remove(category)} className="text-sm font-bold text-red-600 hover:underline">
              حذف
            </button>
          </div>
        ))}
        {!loading && categories.length === 0 && <p className="text-muted">مفيش أقسام لسه.</p>}
      </div>
    </section>
  )
}
