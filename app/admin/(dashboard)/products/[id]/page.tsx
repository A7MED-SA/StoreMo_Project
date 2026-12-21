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

  if (loading) return <div className="block-card-flat h-64 animate-pulse bg-brand-soft/60" />
  if (!product) return <p className="text-muted">المنتج مش موجود.</p>

  return (
    <section>
      <h1 className="mb-6 font-display text-3xl font-extrabold">تعديل المنتج</h1>
      <ProductForm product={product} />
    </section>
  )
}

export default function EditProductPage() {
  return (
    <Suspense fallback={<div className="block-card-flat h-64 animate-pulse bg-brand-soft/60" />}>
      <EditProductContent />
    </Suspense>
  )
}
