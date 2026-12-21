import Link from 'next/link'
import type { Product } from '@/lib/types'
import { ArrowLeftIcon, ShirtIcon } from '@/components/icons'

export function ProductCard({ product }: { product: Product }) {
  const image = product.product_images?.[0]?.url
  const inStock = product.product_variants?.some((v) => v.stock > 0)

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block-card overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-block-lg"
    >
      <div className="relative aspect-[3/4] overflow-hidden border-b-[3px] border-ink bg-sky">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:-rotate-1 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid h-full place-items-center">
            <ShirtIcon className="h-16 w-16 text-ink/35" />
          </div>
        )}
        {!inStock && (
          <span className="absolute top-3 right-3 -rotate-3 rounded-xl border-[3px] border-ink bg-paper px-3 py-1 text-xs font-extrabold shadow-block">
            خلص من المخزون
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold leading-snug">{product.name}</h3>
        <div className="mt-2 flex items-center justify-between">
          <p className="font-display text-xl font-extrabold">
            {product.price} <span className="text-sm">ج.م</span>
          </p>
          <span className="grid h-8 w-8 place-items-center rounded-full border-[3px] border-ink bg-butter transition-transform duration-200 group-hover:-rotate-12">
            <ArrowLeftIcon className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}
