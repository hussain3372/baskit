"use client";

import React, { useEffect, useMemo, useState } from 'react'
import Button from '@/components/ui/button/Button'
import Pagination from '@/components/ui/Pagination'
import Link from 'next/link'
import type { ApiProduct, ProductSortKey } from '@/api/userProducts/types'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { normalizeImageUrl } from '@/utils/cart'
import { useRouter } from 'next/navigation'
import { Favourite } from '@/api/favourite'
import { SortBar } from '../../components/SortControls'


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

const ITEMS_PER_PAGE = 9
const GUEST_FAVOURITES_KEY = 'favourite_product_ids'
const FAVORITES_UPDATED_EVENT = 'favorites-updated'

const getGuestFavouriteIds = (): string[] => {
  if (typeof window === 'undefined') return []

  try {
    const stored = localStorage.getItem(GUEST_FAVOURITES_KEY)
    if (!stored) return []

    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []

    return parsed.map((id) => String(id))
  } catch (error) {
    console.error('Failed to parse guest favourite ids:', error)
    return []
  }
}

const setGuestFavouriteIds = (ids: string[]) => {
  if (typeof window === 'undefined') return
  localStorage.setItem(GUEST_FAVOURITES_KEY, JSON.stringify(ids))
}

// ---------- Card ----------
const ProductCard = ({
  product,
  onFavoriteClick,
  isFavoriteLoading,
  imagePriority = false,
}: {
  product: Product
  onFavoriteClick: (product: Product) => void
  isFavoriteLoading: boolean
  imagePriority?: boolean
}) => {
  const router = useRouter()
  const showDiscount = Boolean(product.is_discount)

  return (

    <div className="flex flex-col bg-white overflow-hidden w-full h-full">

      {/* Image area — aspect-ratio based */}
      <div className="relative overflow-hidden w-full shrink-0" style={{ aspectRatio: '1 / 1' }}>

        {showDiscount && product.discount_percentage !== undefined && product.discount_percentage !== null && `${product.discount_percentage}` !== '0' && (
          <div className="absolute left-2 top-2 z-10 sm:left-3 sm:top-3">
            <span className="inline-flex items-center rounded-full bg-[#D35565] px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-white shadow-sm sm:px-3 sm:py-1.5 sm:text-xs">
              {Number(product.discount_percentage).toFixed(0)}% OFF
            </span>
          </div>
        )}

        {/* Heart button */}
        <button
          type="button"
          onClick={() => onFavoriteClick(product)}
          disabled={isFavoriteLoading}
          className={`absolute right-2 top-2 z-10 flex items-center justify-center rounded-full p-1.5 transition-all duration-300 ease-out sm:right-3 sm:top-3 sm:p-2
            hover:scale-110 ${isFavoriteLoading ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
            } ${product.is_favorite ? 'bg-[#FF8696]' : 'bg-transparent'
            }`}
          aria-label={product.is_favorite ? 'Remove from favourites' : 'Add to favourites'}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={product.is_favorite ? 'white' : '#1a1a1a'}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="sm:w-6 sm:h-6"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <Link href={`/product/${product.slug}`} className="block w-full h-full overflow-hidden">
          <ImageWithEmptyState
            src={product.base_image_url}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
            sizes="(max-width: 413px) 100vw, 413px"
            priority={imagePriority}
          />
        </Link>
      </div>

      {/* Bottom section — flex-1 so all cards stretch equally in a row */}
      <div className="flex flex-col flex-1 items-center px-2 sm:px-4 pt-3 sm:pt-5 pb-0 text-center">

        {/* Name + description — flex-1 pushes price down */}
        <div className="flex flex-col items-center flex-1">
          <h3 className="text-[15px] sm:text-[18px] lg:text-[22px] leading-tight font-medium text-[#252525] line-clamp-2 min-h-[1.4em] sm:min-h-[1.6em]">
            {product.name}
          </h3>
          <p className="text-[12px] sm:text-[13px] lg:text-[14px] mt-1 sm:mt-2 font-normal text-[#252525CC] leading-5 line-clamp-2 min-h-[1.25em]">
            {product.short_description}
          </p>
        </div>

        {/* Price — always at same vertical position */}
        <p className="text-[15px] sm:text-[17px] lg:text-[20px] mt-3 sm:mt-4 mb-3 sm:mb-4 leading-6 tobia-medium text-[#252525]">
          {showDiscount && product.discount_price ? (
            <>
              PKR {Number(product.discount_price).toLocaleString('en-PK', { maximumFractionDigits: 0 })}
              {/* <span className="ml-2 text-[13px] sm:text-[15px] text-[#25252566] line-through decoration-[#D35565]">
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

      {/* Button — always at bottom */}
      <div className="w-full">
        <Button
          variant="primary"
          className="w-full text-[14px] sm:text-[16px] lg:text-[18px] leading-6 font-normal hover:bg-[#252525E6] transition-colors duration-300 ease-out"
          onClick={() => router.push(`/product/${product.slug}`)}
        >
          Add to Baskit
        </Button>
      </div>
    </div>
  )
}

// ---------- Skeleton ----------
function ProductGridSkeleton() {
  return (
    <div
      className="grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-y-6"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col overflow-hidden rounded-sm border border-[#25252514] bg-white"
        >
          <div className="w-full animate-pulse bg-[#E8E4DC]" style={{ aspectRatio: '1 / 1' }} />
          <div className="flex flex-1 flex-col items-center px-3 pt-4 pb-3 sm:px-4">
            <div className="h-4 w-[80%] max-w-[200px] animate-pulse rounded bg-[#E8E4DC]" />
            <div className="mt-2 h-3 w-full max-w-40 animate-pulse rounded bg-[#F0EDE6]" />
            <div className="mt-3 h-5 w-20 animate-pulse rounded bg-[#E8E4DC]" />
            <div className="mt-4 h-10 w-full animate-pulse rounded-sm bg-[#E8E4DC]" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------- ProductGrid ----------
interface ProductGridProps {
  products?: ApiProduct[]
  title?: string
  isLoading?: boolean
  isFetching?: boolean
  loadError?: boolean
  onRefresh?: () => void | Promise<void>
  onRetry?: () => void | Promise<void>
  onResetEmptyState?: () => void | Promise<void>
  sortBy?: ProductSortKey
  onSortChange?: (value: ProductSortKey) => void
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products = [],
  title,
  isLoading = false,
  isFetching = false,
  loadError = false,
  onRefresh,
  onRetry,
  onResetEmptyState,
  sortBy,
  onSortChange,
}) => {
  const [currentPage, setCurrentPage] = useState(1)
  const [canUseFavourites, setCanUseFavourites] = useState(false)
  const [favouriteLoadingId, setFavouriteLoadingId] = useState<string | null>(null)
  const [favouriteOverrides, setFavouriteOverrides] = useState<Record<string, boolean>>({})
  const [guestFavouriteIds, setGuestFavouriteIdsState] = useState<string[]>([])
  const [itemsPerPage, setItemsPerPage] = useState(9)

  useEffect(() => {
    const update = () => setItemsPerPage(window.innerWidth < 640 ? 10 : 9)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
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

    const handleStorage = () => {
      syncFavouriteAccess()
    }

    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const productsSignature = useMemo(
    () =>
      products
        .map((p) => String(p.id))
        .sort()
        .join(','),
    [products]
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [productsSignature])

  const mappedProducts: Product[] = useMemo(() => {
    return products.map((product) => {
      const imageUrl = product.image_url || product.base_image_url
      const normalized = normalizeImageUrl(imageUrl)
      const productId = String(product.id)
      const productSlug = (product as ApiProduct & { slug?: string }).slug || productId
      const isGuestFavourite = guestFavouriteIds.includes(productId)

      return {
        id: productId,
        slug: productSlug,
        base_image_url: normalized,
        name: product.name,
        short_description: product.short_description ?? '',
        price: product.price,
        discount_price: product.discount_price ?? product.sizes?.[0]?.discount_price ?? null,
        discount_percentage: product.discount_percentage ?? product.sizes?.[0]?.discount_percentage ?? null,
        is_discount: product.is_discount ?? product.sizes?.[0]?.is_discount ?? false,
        is_favorite:
          favouriteOverrides[productId] ??
          (canUseFavourites ? Boolean(product.is_favorite) : isGuestFavourite),
      }
    })
  }, [products, favouriteOverrides, guestFavouriteIds, canUseFavourites])
  const handleGuestFavouriteToggle = (productId: string) => {
    const currentIds = getGuestFavouriteIds()
    const exists = currentIds.includes(productId)

    const updatedIds = exists
      ? currentIds.filter((id) => id !== productId)
      : [...currentIds, productId]

    setGuestFavouriteIds(updatedIds)
    setGuestFavouriteIdsState(updatedIds)
    setFavouriteOverrides((prev) => ({
      ...prev,
      [productId]: !exists,
    }))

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
      setFavouriteOverrides((prev) => ({
        ...prev,
        [product.id]: !product.is_favorite,
      }))
      await onRefresh?.()
      window.dispatchEvent(new Event(FAVORITES_UPDATED_EVENT))
    } catch (error) {
      console.error('Failed to toggle product favourite:', error)
    } finally {
      setFavouriteLoadingId((prev) => (prev === product.id ? null : prev))
    }
  }

  // const totalPages = Math.ceil(mappedProducts.length / ITEMS_PER_PAGE)

  // const paginated = sortedProducts.slice(
  //   (currentPage - 1) * ITEMS_PER_PAGE,
  //   currentPage * ITEMS_PER_PAGE
  // )
  const totalPages = Math.ceil(mappedProducts.length / itemsPerPage)

  const paginated = mappedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const displayTitle =
    title ?? (isLoading ? 'All Products' : `All Products (${mappedProducts.length})`)
  const isBasket = title?.toLowerCase().includes('basket')
  const isBouquet = title?.toLowerCase().includes('bouquet')

  const handleEmptyStateAction = () => {
    // if (onResetEmptyState) {
    //   void onResetEmptyState()
    //   return
    // }

    window.location.reload()
    // router.refresh()
  }

  return (
    <section className="w-full">
      {/* <h1   className="text-[#252525] tobia-normal    leading-8 text-[28px] mb-8">
          {displayTitle}
        </h1> */}
      <div className="relative flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        {isFetching && !isLoading && mappedProducts.length > 0 && (
          <div
            className="pointer-events-none absolute inset-x-0 -top-1 h-0.5 overflow-hidden rounded-full bg-[#25252514] sm:-top-2"
            aria-hidden
          >
            <div className="animate-product-grid-fetch h-full w-1/3 bg-[#252525]" />
          </div>
        )}

        <h1 className="tobia-medium mb-2 text-[28px] leading-8 text-[#252525] sm:mb-0">
          {String(displayTitle).split(/([^a-zA-Z\s])/).map((part, i) =>
            /[^a-zA-Z\s]/.test(part) ? (
              <span key={i} style={{ fontFamily: 'Arial, sans-serif' }}>
                {part}
              </span>
            ) : (
              part
            )
          )}
        </h1>
        {onSortChange && sortBy && (
          <SortBar sortBy={sortBy} onSortChange={onSortChange} />
        )}
      </div>

      {isLoading && <ProductGridSkeleton />}

      {!isLoading && loadError && mappedProducts.length === 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-16 text-center">
          <p className="text-[17px] font-medium text-red-900">We couldn&apos;t load products right now.</p>
          <p className="mt-2 text-[14px] text-red-800/90">Check your connection and try again.</p>
          <Button
            variant="primary"
            className="mx-auto mt-8 max-w-[200px]"
            onClick={() => void onRetry?.()}
          >
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !loadError && mappedProducts.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <img src="/images/no-products.png" alt="No products" className="mx-auto mb-6 sm:w-[392px] sm:h-[345px] w-[300px] h-[300px]" />
          <div className='flex flex-col mt-10 max-w-[420px] mx-auto'>
            <h2 className='sm:text-[32px] text-[25px] leading-10  mt-2 tobia-normal text-[#252525]' >        {isBasket
              ? 'No Baskits found'
              : isBouquet
                ? 'No bouquets found'
                : 'No Products found'}</h2>
            <p className='font-light text-[16px] mt-2 leading-5 text-[#252525B8] '>      {isBasket
              ? 'We couldn’t find any Baskits matching your selection. Try adjusting your filters or explore other options.'
              : isBouquet
                ? 'We couldn’t find any bouquets matching your selection. Try adjusting your filters or explore other options.'
                : 'We couldn’t find any Baskits matching your selection. Try adjusting your filters or explore other options.'}</p>
            <Button
              variant='primary'
              className='mt-8 font-normal max-w-[182px] mx-auto'
              onClick={handleEmptyStateAction}
            >
              View all Products
            </Button>
          </div>
        </div>
      )}

      {!isLoading && !loadError && mappedProducts.length > 0 && (
        <>
          <div
            className={`relative grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-2 sm:gap-y-6 lg:grid-cols-3 ${isFetching ? 'opacity-75 transition-opacity duration-200' : ''
              }`}
          >
            {paginated.map((product, index) => (
              <div
                key={product.id}
                className="min-h-0"
                style={{ contentVisibility: 'auto' } as React.CSSProperties}
              >
                <ProductCard
                  product={product}
                  onFavoriteClick={handleFavoriteClick}
                  isFavoriteLoading={
                    canUseFavourites && favouriteLoadingId === product.id
                  }
                  imagePriority={index < 3}
                />
              </div>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
};

export default ProductGrid;
