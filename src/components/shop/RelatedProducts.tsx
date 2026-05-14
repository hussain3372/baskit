// src/components/shop/RelatedProducts.tsx
'use client'

import React, { useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/button/Button'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { parsePriceValue } from '@/utils/cart'

type Product = {
  id: string
  image: string | null
  slug: string
  name: string
  description: string
  price: string
  compare_at_price?: string | null
  is_discount?: boolean
  discount_percentage?: string | number | null
  discount_price?: string | null
  is_favorite?: boolean
}

type ProcessedProduct = {
  id: string
  slug: string
  base_image_url: string | null
  name: string
  short_description: string
  price: string
  compare_at_price?: string | null
  is_discount?: boolean
  discount_percentage?: string | number | null
  discount_price?: string | null
}

export default function RelatedProducts({ products }: { products: Product[] }) {
  const processedProducts: ProcessedProduct[] = useMemo(() => {
    return products.map((product: Product) => {
      const productId = String(product.id)

      return {
        id: productId,
        slug: product.slug || productId,
        base_image_url: product.image,
        name: product.name,
        short_description: product.description ?? '',
        price: product.price,
        compare_at_price: product.compare_at_price,
        is_discount: product.is_discount,
        discount_percentage: product.discount_percentage,
        discount_price: product.discount_price,
      }
    })
  }, [products])

  if (processedProducts.length === 0) {
    return null
  }

  return (
    <>
      <style jsx global>{`
        .related-swiper .swiper-pagination {
          position: relative;
          margin-top: 40px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
        }
        .related-swiper .swiper-pagination-bullet {
          width: 28px;
          height: 5px;
          border-radius: 999px;
          background: #25252530;
          opacity: 1;
          transition: background 0.3s, width 0.3s;
          cursor: pointer;
          margin: 0 !important;
        }
        .related-swiper .swiper-pagination-bullet-active {
          background: #252525;
          width: 48px;
        }
        .related-swiper .swiper-wrapper {
          align-items: stretch;
        }
        .related-swiper .swiper-slide {
          height: auto;
        }
      `}</style>

      <section className="lg:my-20 my-10  mt-7">
        <div className="sm:flex-row flex-col flex sm:items-center gap-3 justify-between mb-8">
          <h2 className="text-[20px] sm:text-[40px] sm:leading-12 leading-8 tobia-normal text-[#252525]">
            More related products
          </h2>
          <Link
            href="/product"
            className="text-[18px] leading-6 whitespace-nowrap sm:text-[18px] max-w-[125px] border border-[#252525] px-5 sm:py-3 py-2 text-[#252525] hover:bg-[#252525] hover:text-white transition-colors font-normal"
          >
            View more
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {processedProducts.slice(0, 3).map((product) => (
            <div key={product.id} className="h-auto">
              <RelatedCard product={product} />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

function RelatedCard({ product }: { product: ProcessedProduct }) {
  const router = useRouter()
  const showDiscount = Boolean(product.is_discount)

  return (
    <div className="flex flex-col bg-white overflow-hidden w-full max-w-[413px] min-h-[576px]">
      <div className="relative overflow-hidden w-full shrink-0" style={{ height: '380px' }}>
        {showDiscount && product.discount_percentage !== undefined && product.discount_percentage !== null && `${product.discount_percentage}` !== '0' && (
          <div className="absolute right-2 top-2 z-10 sm:right-3 sm:top-3">
            <span className="inline-flex items-center rounded-full bg-[#D35565] px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-white shadow-sm sm:px-3 sm:py-1.5 sm:text-xs">
              {product.discount_percentage}% OFF
            </span>
          </div>
        )}

        <Link href={`/product/${product.slug}`} className="relative block w-full h-full overflow-hidden">
          <ImageWithEmptyState
            src={product.base_image_url}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
            sizes="(max-width: 413px) 100vw, 413px"
          />
        </Link>
      </div>

      <div className="flex flex-col items-center justify-between flex-1 px-4 pt-6 pb-4 text-center">
        <div className="flex flex-col items-center gap-1">
          <h3 className="text-[24px] leading-6 font-medium text-[#252525]">{product.name}</h3>
          <p className="text-[14px] mt-2 font-normal text-[#252525CC] leading-5">{product.short_description}</p>
          {showDiscount && product.discount_price ? (
            <div className="mt-6 flex items-center gap-3">
              <p className="text-[20px] leading-6 tobia-medium text-[#252525]">{product.price}</p>
              <p className="text-[16px] leading-6 tobia-medium text-[#25252566] line-through decoration-[#D35565]">
                {product.discount_price}
              </p>
            </div>
          ) : (
            <p className="text-[20px] mt-6 leading-6 tobia-medium text-[#252525]">{product.price}</p>
          )}
        </div>
      </div>
      <div className="w-full">
        <Button
          variant="primary"
          className="w-full text-[18px] leading-6 font-normal hover:bg-[#252525E6] transition-colors duration-300 ease-out"
          onClick={() => router.push(`/product/${product.slug}`)}
        >
          Add to Baskit
        </Button>
      </div>
    </div>
  )
}
