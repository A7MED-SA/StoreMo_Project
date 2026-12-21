import Link from 'next/link'
import type { Product } from '@/lib/types'

export function ProductCard({ product }: { product: Product }) {
  const image = product.product_images?.[0]?.url
  const inStock = product.product_variants?.some((v) => v.stock > 0)

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden rounded-2xl border border-brand/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-brand-soft">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-4xl">👕</div>
        )}
        {!inStock && (
          <span className="absolute top-2 right-2 rounded-full bg-black/70 px-3 py-1 text-xs text-white">
            خلص من المخزون
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold">{product.name}</h3>
        <p className="mt-1 text-lg font-extrabold text-brand">{product.price} ج.م</p>
      </div>
    </Link>
  )
}
