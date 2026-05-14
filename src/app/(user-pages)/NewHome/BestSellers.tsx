'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay } from 'swiper/modules'
import Button from '@/components/ui/button/Button'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { useUserProducts } from '@/hooks/useUserProducts'
import { Favourite } from '@/api/favourite'
import { normalizeImageUrl } from '@/utils/cart'
import 'swiper/css'
import 'swiper/css/pagination'
import Image from 'next/image'
import { addItemToCart, openCartDrawer } from '@/utils/cart'
// ---------- Constants ----------
const GUEST_FAVOURITES_KEY = 'favourite_product_ids'
const FAVORITES_UPDATED_EVENT = 'favorites-updated'

// ---------- Guest favourite helpers ----------
const getGuestFavouriteIds = (): string[] => {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(GUEST_FAVOURITES_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.map((id) => String(id)) : []
  } catch {
    return []
  }
}

const setGuestFavouriteIds = (ids: string[]) => {
  if (typeof window === 'undefined') return
  localStorage.setItem(GUEST_FAVOURITES_KEY, JSON.stringify(ids))
}

// ---------- Types ----------
type Product = {
  id: string
  slug: string
  base_image_url: string | null
  name: string
  short_description: string
  price: string
  discount_price?: string | null
  discount_percentage?: string | number | null
  is_discount?: boolean
  is_favorite: boolean
}

// ---------- Product Card ----------
const ProductCard = ({
  product,
  onFavoriteClick,
  isFavoriteLoading,
}: {
  product: Product
  onFavoriteClick: (product: Product) => void
  isFavoriteLoading: boolean
}) => {
  const router = useRouter()
  const showDiscount = Boolean(product.is_discount)

  return (
    <div className="flex flex-col bg-white  overflow-hidden w-full max-w-[413px] h-[576px]">

      {/* Image area — full width, fixed 380px height */}
      <div className="relative overflow-hidden w-full shrink-0" style={{ height: '380px' }}>

        {showDiscount && product.discount_percentage !== undefined && product.discount_percentage !== null && `${product.discount_percentage}` !== '0' && (
          <div className="absolute left-2 top-2 z-10 sm:left-3 sm:top-3">
            <span className="inline-flex items-center rounded-full bg-[#D35565] px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-white shadow-sm sm:px-3 sm:py-1.5 sm:text-xs">
              {Number(product.discount_percentage).toFixed(0)}% OFF
            </span>
          </div>
        )}

        {/* Heart button — overlays top-right of image */}
        <button
          type="button"
          onClick={() => onFavoriteClick(product)}
          disabled={isFavoriteLoading}
          className={`absolute top-3 right-3 z-10 flex items-center justify-center rounded-full p-2  transition-all duration-300 ease-out
            hover:scale-110 ${isFavoriteLoading ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
            } ${product.is_favorite ? 'bg-[#FF8696]' : 'bg-transparent'
            }`}
          // style={{ padding: product.is_favorite ? '8px 8px' : '0' }}
          aria-label={product.is_favorite ? 'Remove from favourites' : 'Add to favourites'}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke={product.is_favorite ? 'white' : '#1a1a1a'}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <Link href={`/product/${product.slug}?from=home`} className="relative block w-full h-full overflow-hidden">
          <ImageWithEmptyState
            src={product.base_image_url}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
            sizes="(max-width: 413px) 100vw, 413px"
          />
        </Link>
      </div>

      {/* Bottom section — fills remaining 196px */}
      <div className="flex flex-col items-center justify-between flex-1 px-4 pt-6 pb-4 text-center">

        {/* Name + shop */}
        <div className="flex flex-col items-center gap-1">
          <h3 className="text-[24px] leading-6   font-medium text-[#252525]">
            {product.name}
          </h3>
          <p className="text-[14px] mt-2 font-normal text-[#252525CC] leading-5">
            {product.short_description}
          </p>
          {/* Price */}
          <p className="text-[20px] mt-6 leading-6 tobia-medium text-[#252525]">
            {showDiscount && product.discount_price ? (
              <>
                PKR {Number(product.discount_price).toLocaleString('en-PK', { maximumFractionDigits: 0 })}
                {/* <span className="ml-2 text-[15px] text-[#25252566] line-through decoration-[#D35565]">
                  PKR {Number(product.price).toLocaleString('en-PK', { maximumFractionDigits: 0 })}
                </span> */}
              </>
            ) : (
              <>
                PKR {Number(product.price).toLocaleString('en-PK', { maximumFractionDigits: 0 })}
              </>
            )}
          </p>
        </div>


      </div>
      <div className="w-full">
        <Button
          variant="primary"
          className="w-full text-[18px] leading-6 font-normal hover:bg-[#252525E6] transition-colors duration-300 ease-out"
          onClick={() => router.push(`/product/${product.slug}?from=home`)}
        >
          Add to Baskit
        </Button>
      </div>
    </div>
  )
}

// ---------- BestSellers ----------
export default function BestSellers() {
  const {
    data: apiProducts,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useUserProducts(useMemo(() => ({ topselling: true }), []))

  const showInitialSkeleton =
    (isLoading || (isFetching && apiProducts.length === 0)) && !isError

  const [canUseFavourites, setCanUseFavourites] = useState(false)
  const [favouriteLoadingId, setFavouriteLoadingId] = useState<string | null>(null)
  const [favouriteOverrides, setFavouriteOverrides] = useState<Record<string, boolean>>({})
  const [guestFavouriteIds, setGuestFavouriteIdsState] = useState<string[]>([])

  const favouriteApi = new Favourite()

  useEffect(() => {
    const syncFavouriteAccess = () => {
      const token = localStorage.getItem('accessToken')
      const role = (localStorage.getItem('role') || '').toUpperCase()
      const isLoggedInCustomer = Boolean(token) && role === 'CUSTOMER'
      setCanUseFavourites(isLoggedInCustomer)
      if (!token) {
        setGuestFavouriteIdsState(getGuestFavouriteIds())
      } else {
        setGuestFavouriteIdsState([])
      }
    }

    syncFavouriteAccess()
    window.addEventListener('storage', syncFavouriteAccess)
    return () => window.removeEventListener('storage', syncFavouriteAccess)
  }, [])

  const products: Product[] = useMemo(() => {
    return apiProducts.map((product: any) => {
      const imageUrl = product.image_url || product.base_image_url
      const normalized = normalizeImageUrl(imageUrl)
      const productId = String(product.id)
      const productSlug = product.slug || productId
      const isGuestFavourite = guestFavouriteIds.includes(productId)

      return {
        id: productId,
        slug: productSlug,
        base_image_url: normalized,
        name: product.name,
        short_description: product.short_description ?? '',
        price: product.price,
        discount_price: product.discount_price,
        discount_percentage: product.discount_percentage,
        is_discount: product.is_discount,
        is_favorite:
          favouriteOverrides[productId] ??
          (canUseFavourites ? Boolean(product.is_favorite) : isGuestFavourite),
      }
    })
  }, [apiProducts, favouriteOverrides, guestFavouriteIds, canUseFavourites])

  const handleGuestFavouriteToggle = (productId: string) => {
    const currentIds = getGuestFavouriteIds()
    const exists = currentIds.includes(productId)
    const updatedIds = exists
      ? currentIds.filter((id) => id !== productId)
      : [...currentIds, productId]
    setGuestFavouriteIds(updatedIds)
    setGuestFavouriteIdsState(updatedIds)
    setFavouriteOverrides((prev) => ({ ...prev, [productId]: !exists }))
    window.dispatchEvent(new Event(FAVORITES_UPDATED_EVENT))
  }

  const handleFavoriteClick = async (product: Product) => {
    if (!canUseFavourites) {
      handleGuestFavouriteToggle(product.id)
      return
    }
    try {
      setFavouriteLoadingId(product.id)
      await favouriteApi.addToFavourites(product.id)
      setFavouriteOverrides((prev) => ({ ...prev, [product.id]: !product.is_favorite }))
      window.dispatchEvent(new Event(FAVORITES_UPDATED_EVENT))
    } catch (error) {
      console.error('Failed to toggle favourite:', error)
    } finally {
      setFavouriteLoadingId((prev) => (prev === product.id ? null : prev))
    }
  }

  return (
    <>
      <style jsx global>{`
        .bestsellers-swiper .swiper-pagination {
          position: relative;
          margin-top: 40px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
        }
        .bestsellers-swiper .swiper-pagination-bullet {
          width: 28px;
          height: 5px;
          border-radius: 999px;
          background: #25252530;
          opacity: 1;
          transition: background 0.3s, width 0.3s;
          cursor: pointer;
          margin: 0 !important;
        }
        .bestsellers-swiper .swiper-pagination-bullet-active {
          background: #252525;
          width: 48px;
        }
        .bestsellers-swiper .swiper-wrapper {
          align-items: stretch;
        }
        .bestsellers-swiper .swiper-slide {
          height: auto;
        }
      `}</style>

      <section className="relative  overflow-hidden bg-[#FFFEE5] py-20">
        {/* Background Image */}
        <Image
          src="/images/lines.png"
          alt="background lines"
          fill
          className="object-cover object-center opacity-60"
        />
        <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-20 relative z-10">

          {/* Top Text Row */}
          <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between lg:mb-12">
            <div className='flex flex-col max-w-[740px]'>
              <p className="text[16px] leading-5 font-medium uppercase tracking-wide text-[#D35565] mb-2">
                Best SELLING
              </p>
              <h2 className="max-w-[740px] tobia-medium sm:text-[56px] text-[30px] leading-9 sm:leading-14 tracking-tight text-[#252525]">
                Our curated picks for Moms
              </h2>
            </div>
            <p className="max-w-[388px] font-light sm:text-right text-[20px] leading-6 text-[#222222] sm:mt-2">
              Tried, loved, and sent again. Signature baskets and bouquets, crafted to impress delivered today.
            </p>
          </div>

          {isFetching && !showInitialSkeleton && products.length > 0 && (
            <div className="pointer-events-none mb-6 h-0.5 w-full overflow-hidden rounded-full bg-[#25252514]" aria-hidden>
              <div className="animate-product-grid-fetch h-full w-1/3 bg-[#D35565]" />
            </div>
          )}

          {showInitialSkeleton && (
            <div className="py-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex h-[576px] w-full flex-col overflow-hidden bg-white"
                    aria-busy="true"
                    aria-label="Loading best sellers"
                  >
                    <div className="h-[380px] w-full animate-pulse bg-[#E8E4DC]" />
                    <div className="flex-1 p-4">
                      <div className="mb-2 h-6 w-[75%] max-w-60 animate-pulse rounded bg-[#E8E4DC]" />
                      <div className="mb-4 h-4 w-[50%] max-w-40 animate-pulse rounded bg-[#F0EDE6]" />
                      <div className="mt-6 h-6 w-[33%] max-w-[100px] animate-pulse rounded bg-[#E8E4DC]" />
                    </div>
                    <div className="p-4">
                      <div className="h-12 w-full animate-pulse rounded bg-[#E8E4DC]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="text-[17px] font-medium text-red-900">We&apos;re refreshing our picks.</p>
              <p className="mt-2 text-[14px] text-red-800/90">Please check back in a moment.</p>
              <Button
                variant="primary"
                className="mx-auto mt-6 max-w-[200px]"
                onClick={() => void refetch()}
              >
                Try again
              </Button>
            </div>
          )}

          {!showInitialSkeleton && !isError && products.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              <Image src="/images/no-products.png" alt="Curating more options" width={392} height={345} className="mx-auto mb-6" />
              <div className='flex flex-col mt-10 max-w-[420px] mx-auto'>
                <h2 className='sm:text-[32px] text-[25px] leading-10  mt-2 tobia-normal text-[#252525]' >More collections coming soon</h2>
                <p className='font-light text-[16px] leading-5 text-[#252525B8] '>We’re currently curating new favorites for this collection. Explore our other beautiful options in the meantime!</p>
                <Link href="/product">

                  <Button variant='primary' className='mt-10 max-w-[182px] mx-auto'>Explore All Products</Button>
                </Link>
              </div>

            </div>
          )}

          {!showInitialSkeleton && !isError && products.length > 0 && (
            <>
              {/* Mobile: 2 per slide */}
              <div className="block sm:hidden">
                <Swiper
                  modules={[Pagination, Autoplay]}
                  slidesPerView={1}
                  slidesPerGroup={1}
                  spaceBetween={20}
                  pagination={{ clickable: true }}
                  autoplay={{
                    delay: 7000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }}
                  speed={900}
                  loop={false}
                  watchOverflow={true}
                  className="bestsellers-swiper"
                >
                  {products.slice(0, 6).map((product) => (
                    <SwiperSlide key={product.id} className="h-auto self-stretch">
                      <div className="flex h-full justify-center pb-2">
                        <ProductCard
                          product={product}
                          onFavoriteClick={handleFavoriteClick}
                          isFavoriteLoading={canUseFavourites && favouriteLoadingId === product.id}
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>

              {/* Desktop: 3 per slide */}
              {/* <div className="hidden sm:block">
                <Swiper
                  modules={[Pagination, Autoplay]}
                  slidesPerView={3}
                  slidesPerGroup={3}
                  spaceBetween={20}
                  pagination={{ clickable: true }}
                  autoplay={{ delay: 7000, disableOnInteraction: false, pauseOnMouseEnter: true }}
                  speed={900}
                  loop={products.slice(0, 3).length > 3}
                  className="bestsellers-swiper"
                >
                  {products.slice(0, 6).map((product) => (
                    <SwiperSlide key={product.id} className="h-auto self-stretch">
                      <div className="h-full pb-2">
                        <ProductCard
                          product={product}
                          onFavoriteClick={handleFavoriteClick}
                          isFavoriteLoading={canUseFavourites && favouriteLoadingId === product.id}
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div> */}

              <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-6">
                {products.slice(0, 6).map((product) => (
                  <div key={product.id} className="flex justify-center">
                    <ProductCard
                      product={product}
                      onFavoriteClick={handleFavoriteClick}
                      isFavoriteLoading={canUseFavourites && favouriteLoadingId === product.id}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  )
}