'use client'

import { useParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { ProductForm } from '@/components/admin/product-form'
import { listAllProducts } from '@/lib/services/admin-product-service'
import type { Product } from '@/lib/types'

function EditProductContent() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listAllProducts()
      .then((all) => setProduct(all.find((p) => p.id === id) ?? null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="text-muted">بيحمّل…</p>
  if (!product) return <p className="text-muted">المنتج مش موجود.</p>

  return (
    <section>
      <h1 className="mb-6 text-2xl font-extrabold">تعديل المنتج</h1>
      <ProductForm product={product} />
    </section>
  )
}

export default function EditProductPage() {
  return (
    <Suspense fallback={<p className="text-muted">بيحمّل…</p>}>
      <EditProductContent />
    </Suspense>
  )
}
