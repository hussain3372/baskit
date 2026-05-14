// import React from 'react'

// export default function HamperBaskits() {
//     return (
//         <section className="w-full bg-[#FFFEF2] py-16 lg:py-20">

//             <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-20">

//                 {/* Top Text Row */}

//                 <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between lg:mb-12">
//                     <h2 className="max-w-[550px] tobia-normal sm:text-[48px] text-[20px] leading-14 tracking-tight text-[#252525]">
//                         Our handcrafted hamper baskets
//                     </h2>
//                     <p className="max-w-[320px] font-light text-right text-[20px] leading-6 text-[#252525CC] sm:mt-2 lg:text-base">
//                         Discover a blooming collection of fresh, handpicked bouquets designed to express every emotion beautifully.

//                     </p>
//                 </div>
//             </div>
//         </section>
//     )
// }

'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'
import Button from '@/components/ui/button/Button'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { useUserProducts } from '@/hooks/useUserProducts'
import { Favourite } from '@/api/favourite'
import { normalizeImageUrl } from '@/utils/cart'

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

  return (
    <div className="flex flex-col items-center text-center space-y-4 sm:space-y-6 group h-full justify-between">
      {/* Image box */}
      <div className="relative flex h-80 w-full items-center justify-center overflow-hidden px-3 py-5 transition-all duration-300 bg-[#F7F6EA] rounded-[12px] group-hover:bg-[#ebd9c7] sm:h-[280px] lg:h-80">
        {/* Favourite button */}
        <button
          type="button"
          onClick={() => onFavoriteClick(product)}
          disabled={isFavoriteLoading}
          className={`absolute top-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-110 ${
            isFavoriteLoading ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
          }`}
          aria-label={product.is_favorite ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Heart
            size={24}
            strokeWidth={1.8}
            className="transition-colors duration-150"
            fill={product.is_favorite ? 'red' : 'transparent'}
            stroke={product.is_favorite ? 'red' : '#252525'}
          />
        </button>

        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <div className="relative h-full w-full">
            <ImageWithEmptyState
              src={product.base_image_url}
              alt={product.name}
              className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 50vw, 33vw"
            />
          </div>
        </Link>
      </div>

      {/* Text */}
      <div className="space-y-1.5 flex flex-col flex-1 w-full">
        <h3 className="text-[18px] sm:text-[20px] leading-6 font-normal text-[#252525]">
          {product.name}
        </h3>
        <p className="flex-1 text-[#252525CC] text-[13px] sm:text-[14px] leading-5">
          {product.short_description}
        </p>
      </div>

      {/* Price */}
      <p className="text-[18px] sm:text-[20px] leading-6 tobia-normal text-[#252525]">
        <span className="mr-[4px]">PKR</span>
        {product.price}
      </p>

      {/* CTA */}
      <div className="w-full">
        <Button
          variant="primary"
          className="w-full text-[18px] leading-6 font-normal"
          onClick={() => router.push(`/product/${product.slug}`)}
        >
          Add to Baskit
        </Button>
      </div>
    </div>
  )
}

// ---------- HamperBaskits ----------
export default function HamperBaskits() {
  const {
    data: apiProducts,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useUserProducts(useMemo(() => ({ product_type: 'BASKET' }), []))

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

  // Map and slice to first 6 only
  const products: Product[] = useMemo(() => {
    return apiProducts
      .slice(0, 6)
      .map((product: any) => {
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
    <section className="w-full bg-[#FFFEF2] py-16 lg:py-20">
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-20">

        {/* Top Text Row */}
        <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between lg:mb-12">
          <h2 className="max-w-[550px] tobia-normal sm:text-[48px] text-[30px] leading-9 sm:leading-14 tracking-tight text-[#252525]">
            Our handcrafted hamper baskets
          </h2>
          <p className="max-w-[320px] font-light sm:text-right text-[20px] leading-6 text-[#252525CC] sm:mt-2 lg:text-base">
            Discover a blooming collection of fresh, handpicked bouquets designed to express every emotion beautifully.
          </p>
        </div>

        {isFetching && !showInitialSkeleton && products.length > 0 && (
          <div className="pointer-events-none mb-6 h-0.5 w-full overflow-hidden rounded-full bg-[#25252514]" aria-hidden>
            <div className="animate-product-grid-fetch h-full w-1/3 bg-[#252525]" />
          </div>
        )}

        {showInitialSkeleton && (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3 lg:gap-y-16" aria-busy="true" aria-label="Loading hampers">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center space-y-4">
                <div className="h-80 w-full animate-pulse rounded-[12px] bg-[#E8E4DC] sm:h-[280px] lg:h-80" />
                <div className="h-5 w-[70%] animate-pulse rounded bg-[#E8E4DC]" />
                <div className="h-4 w-full max-w-[200px] animate-pulse rounded bg-[#F0EDE6]" />
                <div className="h-5 w-24 animate-pulse rounded bg-[#E8E4DC]" />
                <div className="h-11 w-full animate-pulse rounded-sm bg-[#E8E4DC]" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="text-[17px] font-medium text-red-900">We&apos;re refreshing our collection.</p>
            <p className="mt-2 text-[14px] text-red-800/90">Please check back in a moment.</p>
            <Button variant="primary" className="mx-auto mt-6 max-w-[200px]" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        )}

        {!showInitialSkeleton && !isError && products.length === 0 && (
          <div className="py-20 text-center text-gray-500">Exciting new collections are coming soon!</div>
        )}

        {!showInitialSkeleton && !isError && products.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10 sm:gap-y-12 lg:gap-y-16">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onFavoriteClick={handleFavoriteClick}
                isFavoriteLoading={canUseFavourites && favouriteLoadingId === product.id}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}