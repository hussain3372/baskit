'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import RelatedProducts from '@/components/shop/RelatedProducts'
import ProductDetailsPurchase from '@/components/shop/ProductDetailsPurchase'
import Reviews from '@/app/(user-pages)/NewHome/Reviews'
import ImageMagnifier from './ImageMagnifier'
import { useSearchParams } from 'next/navigation'
type ApiItem = {
  id: string
  name: string
  quantity: number
}

type ProductSize = {
  id: string
  size_code: string
  label: string
  price: string
  compare_at_price?: string
  is_active?: boolean
  stock_quantity?: number | null
  fillers?: string[]
  colors?: {
    decorative_colors: string[]
    net: string[]
    product_color: string[]
    ribbon: string[]
  }
}

type RelatedProduct = {
  id: string
  image: string | null
  slug: string
  name: string
  description: string
  price: string
}

type ProductDetailPageClientProps = {
  productId: string
  detailName: string
  productTypeName: string
  detailImage: string | null
  initialPrice: string
  detailDescription: string
  mediaImages: string[]
  sizes: ProductSize[]
  apiItems: ApiItem[]
  hideTitleAndPrice: boolean
  discountPriceLabel?: string
  discountPercentage?: string | number | null
  isDiscount?: boolean
  localIncludes: string[]
  related: RelatedProduct[]
}

const PRODUCT_STATIC_STEPS = [
  {
    number: '01',
    title: 'A note about substitutions',
    content:
      'We handcraft most of our products in small batches and source ingredients from local businesses. As availability may vary, we may substitute an item with one of equal or greater value while maintaining our quality standards.',
  },
  {
    number: '02',
    title: 'Greeting cards instructions',
    content:
      'A complimentary greeting card is included with every order. You can choose a blank card or add a custom message up to 180 characters by entering it during checkout. Your message will also appear in your order confirmation email.',
  },
  {
    number: '03',
    title: 'Disclaimer',
    content:
      'Please note that lals may modify our product packaging slightly based on the availability of raw materials. These updates are made with care to maintain our high quality standards.',
  },
]

export default function ProductDetailPageClient({
  productId,
  detailName,
  productTypeName,
  detailImage,
  initialPrice,
  detailDescription,
  mediaImages,
  sizes,
  apiItems,
  hideTitleAndPrice,
  discountPriceLabel,
  discountPercentage,
  isDiscount,
  localIncludes,
  related,
}: ProductDetailPageClientProps) {
  const [displayPrice, setDisplayPrice] = useState(initialPrice)
  const [compareAtPrice, setCompareAtPrice] = useState<string | undefined>()
  const [isMobile, setIsMobile] = useState(false)
  const searchParams = useSearchParams()
  const fromHome = searchParams.get('from') === 'home'

  useEffect(() => {
    const checkScreen = () => setIsMobile(window.innerWidth < 1024)

    checkScreen()
    window.addEventListener('resize', checkScreen)

    return () => window.removeEventListener('resize', checkScreen)
  }, [])

  const handlePriceChange = (price: string, comparePrice?: string) => {
    setDisplayPrice(price)
    setCompareAtPrice(comparePrice)
  }

  // All images in order: base image first, then media images
  const allImages: (string | null)[] = [detailImage, ...mediaImages]

  // Index of the image currently shown in the main container
  const [selectedIndex, setSelectedIndex] = useState(0)

  const selectedImage = allImages[selectedIndex]

  // Thumbnails = every image except the one currently selected
  const thumbnails = allImages
    .map((src, index) => ({ src, index }))
    .filter(({ index }) => index !== selectedIndex)

  return (
    <main className="w-full">
      <div className="max-w-[1440px] mx-auto px-5 lg:px-20">
        <nav className="flex items-center gap-2 mt-5 flex-wrap" aria-label="Breadcrumb">
          <Link href="/" className="text-[14px] leading-5 font-light text-[#25252599] hover:text-[#252525] transition-colors">
            Home
          </Link>
          <span className="text-[14px] font-light text-[#25252599]">{`>`}</span>
          {!fromHome && productTypeName && (
            <>
              <Link
                href={
                  productTypeName.toLowerCase() === "basket"
                    ? "/gift-hampers"
                    : "/bouqets"
                }
                className="text-[14px] leading-5 font-light text-[#25252599] hover:text-[#252525] transition-colors"
              >
                {productTypeName}
              </Link>
              <span className="text-[14px] font-light text-[#25252599]">{`>`}</span>
            </>
          )}
          <span className="text-[14px] leading-5 font-light text-[#252525]">
            {detailName}
          </span>
        </nav>

        <section className="flex flex-col lg:flex-row lg:gap-10 gap-6 mt-10">
          <div
            className="w-full lg:w-[760px] lg:min-w-[760px] lg:sticky lg:top-20 self-start"
          // style={{ flexShrink: 0 }}
          >
            <div className="-mx-5 sm:mx-0">
              <div className="lg:max-h-[calc(100vh-5rem)] mt-3 lg:overflow-y-auto scrollbar-hide">

                {/* ── Main image — magnifier active ── */}
                <div className="relative w-full h-full min-h-[200px] sm:h-[400px] bg-[#F5F1E8] overflow-hidden">
                  <ImageMagnifier
                    key={String(selectedImage)} // remount on swap to reset magnifier state
                    src={selectedImage}
                    alt={detailName}
                    className="object-contain object-center"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    enableMagnifier={!isMobile}
                    magnifierSize={200}
                    zoomLevel={2.5}
                  />
                </div>

                {/* ── Thumbnails — no magnifier, click to promote ── */}
                {thumbnails.length > 0 && (
                  <div className="grid grid-cols-2">
                    {thumbnails.map(({ src, index }) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedIndex(index)}
                        className="relative overflow-hidden flex items-center justify-center cursor-pointer group/thumb"
                        style={{ aspectRatio: '1 / 1' }}
                        aria-label={`View image ${index + 1}`}
                      >
                        {/* Subtle hover tint */}
                        {/* <span className="absolute inset-0 z-10 bg-black/0 group-hover/thumb:bg-black/10 transition-colors duration-200 pointer-events-none" /> */}

                        <ImageMagnifier
                          src={src}
                          alt={`${detailName} view ${index + 1}`}
                          className="object-contain object-top cursor-pointer"
                          sizes="(max-width: 1024px) 50vw, 25vw"
                          enableMagnifier={false}
                        />
                      </button>
                    ))}
                  </div>
                )}

              </div>
            </div>
          </div>

          <ProductDetailsPurchase
            productId={productId}
            detailName={detailName}
            productTypeName={productTypeName}
            detailImage={detailImage}
            detailPrice={displayPrice}
            detailDescription={detailDescription}
            sizes={sizes}
            apiItems={apiItems}
            localIncludes={localIncludes}
            hideTitleAndPrice
            discountPriceLabel={discountPriceLabel}
            discountPercentage={discountPercentage}
            isDiscount={isDiscount}
            onPriceChange={handlePriceChange}
          />
        </section>

        {PRODUCT_STATIC_STEPS.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-3 lg:gap-20 gap-8  mt-20 sm:pb-25 pb-7">
            {PRODUCT_STATIC_STEPS.map((section) => (
              <div key={section.number} className="space-y-4">
                <p className="text-[20px] leading-6 text-brand-contrast tobia-normal tracking-wide">
                  {section.number}
                </p>
                <h3 className="text-[24px] leading-7 tobia-normal text-[#111111]">
                  {section.title}
                </h3>
                <p className="text-[16px] leading-5 text-[#252525CC] max-w-[373px] font-light">
                  {section.content}
                </p>
              </div>
            ))}
          </section>
        )}

        <RelatedProducts products={related} />
      </div>
      <Reviews />
    </main>
  )
}