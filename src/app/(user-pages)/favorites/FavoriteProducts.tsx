'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Button from '@/components/ui/button/Button'
import Pagination from '@/components/ui/Pagination'
import { Favourite, type FavouriteProduct } from '@/api/favourite'
import { UserProduct } from '@/api/userProducts'
import type { ApiProduct } from '@/api/userProducts/types'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { normalizeImageUrl } from '@/utils/cart'
import { useRouter } from 'next/navigation'

const ITEMS_PER_PAGE = 12
const FAVORITES_UPDATED_EVENT = 'favorites-updated'
const GUEST_FAVOURITES_KEY = 'favourite_product_ids'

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

const toFavouriteProduct = (product: ApiProduct): FavouriteProduct => {
  const normalized = product as ApiProduct & { slug?: string }

  return {
    id: String(product.id),
    slug: normalized.slug || String(product.id),
    image_url: product.image_url ?? product.base_image_url ?? null,
    name: product.name,
    price: product.price,
    short_description: product.short_description ?? product.description ?? '',
  }
}

// ---------- Custom Select ----------
type SelectOption = { label: string; value: string }

const CustomSelect = ({
  options,
  value,
  onChange,
}: {
  options: SelectOption[]
  value: string
  onChange: (val: string) => void
}) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative w-full">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2.5 px-4 py-3 border-2 transition-all duration-200 w-full justify-between
          ${open
            ? 'border-[#252525] bg-[#F5F1E8] text-[#252525]'
            : 'border-[#25252514] bg-white text-[#252525] hover:border-[#2525253D]'
          }`}
      >
        <span>{selected?.label}</span>
        <svg
          className={`w-3.5 h-3.5 text-[#252525] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 12 12"
          fill="none"
        >
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 bg-white border-2 border-[#25252514] shadow-lg z-20 min-w-full overflow-hidden">
          <ul className="divide-y divide-[#25252508]">
            {options.map((opt) => (
              <li key={opt.value}>
                <button
                  onClick={() => { onChange(opt.value); setOpen(false) }}
                  className={`w-full text-left px-4 py-2.5 text-[13px] hover:bg-[#f5ede4] transition-colors duration-150 ${opt.value === value ? 'text-[#252525] font-medium' : 'text-[#252525CC]'
                    }`}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ---------- Sort Icon Button ----------
const SortToggle = ({ asc, onToggle }: { asc: boolean; onToggle: () => void }) => (
  <button
    onClick={onToggle}
    className="flex items-center justify-center w-11 h-10 py-2 px-3 border border-[#2525253D] bg-[#FFFFFF66] hover:border-[#252525] transition-colors duration-200"
    title={asc ? 'Sort ascending' : 'Sort descending'}
  >
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#252525]">
      <path d="M5 3v10M5 13l-2-2M5 13l2-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 13V3M11 3L9 5M11 3l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"
        style={{ opacity: asc ? 1 : 0.35 }}
      />
    </svg>
  </button>
)

// ---------- Product Card ----------
const ProductCard = ({
  product,
  onToggleFavourite,
  isUpdating,
}: {
  product: FavouriteProduct
  onToggleFavourite: (productId: string) => void
  isUpdating: boolean
}) => {
  const router = useRouter()

  return (
    // <div className="flex flex-col items-center text-center space-y-4 sm:space-y-6 group h-full justify-between ">
    //   <div className="relative flex h-80 w-full items-center justify-center overflow-hidden px-3 py-5 transition-all duration-300 group-hover:bg-[#ebd9c7] sm:h-[280px] lg:h-80">
    //     <Link href={`/product/${product.slug}`} className="block h-full w-full">
    //       <div className="relative h-full w-full">
    //         {/* <button
    //           type="button"
    //           disabled={isUpdating}
    //           onClick={(e) => {
    //             e.preventDefault()
    //             onToggleFavourite(product.id)
    //           }}
    //           aria-label="Remove from favourites"
    //           className={`absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center transition-transform duration-200 hover:scale-110 ${isUpdating ? 'opacity-70 cursor-not-allowed' : ''}`}
    //         >
    //           <svg
    //             width="22"
    //             height="22"
    //             viewBox="0 0 24 24"
    //             fill="#e05c5c"
    //             stroke="#e05c5c"
    //             strokeWidth="1.5"
    //             xmlns="http://www.w3.org/2000/svg"
    //           >
    //             <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    //           </svg>
    //         </button> */}
    //         <button
    //           type="button"
    //           disabled={isUpdating}
    //           onClick={(e) => {
    //             e.preventDefault()
    //             onToggleFavourite(product.id)
    //           }}
    //           aria-label="Remove from favourites"
    //           className={`absolute top-3 right-3 z-10 flex items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 ${isUpdating ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
    //             } bg-[#FF8696]`}
    //           style={{ padding: '8px' }}
    //         >
    //           <svg
    //             width="22"
    //             height="22"
    //             viewBox="0 0 24 24"
    //             fill="none"
    //             stroke="white"
    //             strokeWidth="1.5"
    //             xmlns="http://www.w3.org/2000/svg"
    //           >
    //             <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    //           </svg>
    //         </button>
    //         <ImageWithEmptyState
    //           src={normalizeImageUrl(product.image_url)}
    //           alt={product.name}
    //           className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
    //           sizes="(max-width: 1024px) 50vw, 33vw"
    //         />
    //       </div>
    //     </Link>
    //   </div>

    //   <div className="space-y-1.5">
    //     <h3 className="text-[18px] sm:text-[20px] font-medium text-[#252525]">
    //       {product.name}
    //     </h3>
    //     <p className="text-[#252525CC] text-[13px] sm:text-[14px] leading-5">
    //       {product.short_description ?? ''}
    //     </p>
    //   </div>

    //   <p className="text-[18px] sm:text-[20px] font-semibold text-[#252525]">
    //     {/* {product.price} */}
    //     PKR {Number(product.price).toLocaleString('en-PK', { maximumFractionDigits: 0 })}
    //   </p>

    //   <div className="w-full">
    //     <Button variant="primary" className="w-full" onClick={() => router.push(`/product/${product.slug}`)}>
    //       Add to Baskit
    //     </Button>
    //   </div>
    // </div>
    <div className="flex flex-col bg-white overflow-hidden w-full h-full">

      <div className="relative overflow-hidden w-full flex-shrink-0" style={{ aspectRatio: '1 / 1' }}>

        <button
          type="button"
          disabled={isUpdating}
          onClick={(e) => {
            e.preventDefault()
            onToggleFavourite(product.id)
          }}
          aria-label="Remove from favourites"
          className={`absolute top-3 right-3 z-10 flex items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 ${isUpdating ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'} bg-[#FF8696]`}
          style={{ padding: '8px' }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <Link href={`/product/${product.slug}`} className="relative block w-full h-full overflow-hidden">
          <ImageWithEmptyState
            src={normalizeImageUrl(product.image_url)}
            alt={product.name}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 1024px) 50vw, 33vw"
          />
        </Link>
      </div>

      <div className="flex flex-col flex-1 items-center px-2 sm:px-4 pt-3 sm:pt-5 pb-0 text-center">

        <div className="flex flex-col items-center flex-1">
          <h3 className="text-[15px] sm:text-[18px] lg:text-[22px] leading-tight font-medium text-[#252525] line-clamp-2 min-h-[1.4em] sm:min-h-[1.6em]">
            {product.name}
          </h3>
          <p className="text-[12px] sm:text-[13px] lg:text-[14px] mt-1 sm:mt-2 font-normal text-[#252525CC] leading-5 line-clamp-2 min-h-[1.25em]">
            {product.short_description ?? ''}
          </p>
        </div>

        <p className="text-[15px] sm:text-[17px] lg:text-[20px] mt-3 sm:mt-4 mb-3 sm:mb-4 leading-6 tobia-medium text-[#252525]">
          PKR {Number(product.price).toLocaleString('en-PK', { maximumFractionDigits: 0 })}
        </p>

      </div>

      <div className="w-full">
        <Button variant="primary" className="w-full" onClick={() => router.push(`/product/${product.slug}`)}>
          Add to Baskit
        </Button>
      </div>
    </div>
  )
}

// ---------- Sort & Filter helpers ----------
const SORT_OPTIONS: SelectOption[] = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Name: A–Z', value: 'name_asc' },
  { label: 'Name: Z–A', value: 'name_desc' },
]

const parsePKR = (price: string) =>
  parseInt(price.replace(/[^0-9]/g, ''), 10) || 0

const sortProducts = (list: FavouriteProduct[], sort: string): FavouriteProduct[] => {
  const copy = [...list]
  if (sort === 'price_asc') return copy.sort((a, b) => parsePKR(a.price) - parsePKR(b.price))
  if (sort === 'price_desc') return copy.sort((a, b) => parsePKR(b.price) - parsePKR(a.price))
  if (sort === 'name_asc') return copy.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'name_desc')
    return copy.sort((a, b) => b.name.localeCompare(a.name))
  return copy // newest = default order
}

// ---------- FavoriteProducts ----------
export default function FavoriteProducts() {
  const favouriteApi = new Favourite()
  const userProductApi = new UserProduct()
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState('newest')
  const [priceAsc, setPriceAsc] = useState(true)
  const [apiFavouriteProducts, setApiFavouriteProducts] = useState<FavouriteProduct[]>([])
  const [guestFavouriteProducts, setGuestFavouriteProducts] = useState<FavouriteProduct[]>([])
  const [canUseFavourites, setCanUseFavourites] = useState(false)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const getCanUseFavourites = () => {
    const token = localStorage.getItem('accessToken')
    const role = (localStorage.getItem('role') || '').toUpperCase()
    return Boolean(token) && role === 'CUSTOMER'
  }

  const syncFavouriteAccess = () => {
    setCanUseFavourites(getCanUseFavourites())
  }

  // const fetchGuestFavourites = async () => {
  //   const ids = getGuestFavouriteIds()

  //   if (ids.length === 0) {
  //     setGuestFavouriteProducts([])
  //     return
  //   }

  //   const results = await Promise.allSettled(
  //     ids.map(async (id) => {
  //       const product = await userProductApi.getProductById(id)
  //       return toFavouriteProduct(product)
  //     })
  //   )

  //   const resolvedProducts = results
  //     .filter((result): result is PromiseFulfilledResult<FavouriteProduct> => result.status === 'fulfilled')
  //     .map((result) => result.value)

  //   setGuestFavouriteProducts(resolvedProducts)
  // }
  const fetchGuestFavourites = async () => {
    const ids = getGuestFavouriteIds()

    if (ids.length === 0) {
      setGuestFavouriteProducts([])
      return
    }

    try {
      // Fetch all products and filter by stored IDs
      const allProducts = await userProductApi.getUserProducts()

      const idSet = new Set(ids.map(String))
      const matchedProducts = allProducts
        .filter((product) => idSet.has(String(product.id)))
        .map(toFavouriteProduct)

      setGuestFavouriteProducts(matchedProducts)
    } catch (error) {
      console.error('Failed to fetch guest favourite products:', error)
      setGuestFavouriteProducts([])
    }
  }
  const fetchFavourites = async () => {
    try {
      setLoading(true)
      const canUse = getCanUseFavourites()
      setCanUseFavourites(canUse)

      const [apiRes] = await Promise.all([
        canUse ? favouriteApi.getFavourites() : Promise.resolve([] as FavouriteProduct[]),
        fetchGuestFavourites(),
      ])

      setApiFavouriteProducts(Array.isArray(apiRes) ? apiRes : [])
    } catch (error) {
      console.error('Failed to fetch favourite products:', error)
      setApiFavouriteProducts([])
      await fetchGuestFavourites()
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    syncFavouriteAccess()
    fetchFavourites()

    const handleStorage = () => {
      syncFavouriteAccess()
      fetchFavourites()
    }

    const handleFavoritesUpdate = () => {
      fetchFavourites()
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdate)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdate)
    }
  }, [])

  const handleSortChange = (val: string) => {
    setSortBy(val)
    setCurrentPage(1)
  }

  const handleSortToggle = () => {
    setPriceAsc((v) => !v)
    setSortBy((prev) => {
      if (prev === 'price_asc') return 'price_desc'
      if (prev === 'price_desc') return 'price_asc'
      return prev
    })
    setCurrentPage(1)
  }

  const handleToggleFavourite = async (productId: string) => {
    if (!canUseFavourites) {
      const currentIds = getGuestFavouriteIds()
      const updatedIds = currentIds.filter((id) => id !== productId)
      setGuestFavouriteIds(updatedIds)
      await fetchFavourites()
      return
    }

    try {
      setUpdatingId(productId)
      await favouriteApi.addToFavourites(productId)
      await fetchFavourites()
    } catch (error) {
      console.error('Failed to update favourite product:', error)
    } finally {
      setUpdatingId((prev) => (prev === productId ? null : prev))
    }
  }

  const mergedFavourites = React.useMemo(() => {
    const merged = [...apiFavouriteProducts]
    const seen = new Set(apiFavouriteProducts.map((item) => String(item.id)))

    guestFavouriteProducts.forEach((item) => {
      const id = String(item.id)
      if (!seen.has(id)) {
        merged.push(item)
        seen.add(id)
      }
    })

    return merged
  }, [apiFavouriteProducts, guestFavouriteProducts])

  const sorted = sortProducts(mergedFavourites, sortBy)

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE)

  const paginated = sorted.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto">

      {/* Breadcrumbs — no horizontal padding */}
      <nav className="py-4 sm:px-30 px-4">
        <ol className="flex items-center gap-2 text-[13px] text-[#252525CC]">
          <li>
            <Link href="/" className="hover:text-[#252525] text-[#25252599] font-light text-[14px] transition-colors">
              Home
            </Link>
          </li>
          <li>
            <svg viewBox="0 0 6 10" fill="none" className="w-1.5 h-2.5 inline-block">
              <path d="M1 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </li>
          <li className="text-[#252525] font-medium text-[14px] leading-5">Favourites</li>
        </ol>
      </nav>

      {/* Main content — px-[120px] */}
      <div className="lg:px-30 sm:px-10 px-2 py-10">

        {/* Page heading */}
        <h1 className="text-[#252525] tobia-medium text-[32px] sm:text-[44px] leading-11 mb-4 sm:mb-15">
          Favorites
        </h1>

        {/* Sub-header: count + filters */}
        <div className="flex sm:flex-row flex-col gap-3  sm:items-center sm:justify-between mb-10">
          <p className="text-[#252525] tobia-normal text-[24px] sm:text-[26px] leading-8">
            All products ({sorted.length})
          </p>

          <div className="flex items-center gap-2">
            {/* <CustomSelect
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={handleCategoryChange}
            /> */}
            <CustomSelect
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={handleSortChange}
            />
            {/* <SortToggle asc={priceAsc} onToggle={handleSortToggle} /> */}
          </div>
        </div>

        {loading && (
          <div className="text-center py-20 text-[#252525CC]">
            Loading favourites...
          </div>
        )}

        {/* Empty state */}
        {!loading && sorted.length === 0 && (
          <div className="text-center  text-gray-500">
            <img src="/images/no-products.png" alt="No products" className="mx-auto mb-6 sm:w-[392px] sm:h-[345px] w-[300px] h-[300px]" />
            <div className='flex flex-col mt-10 max-w-[420px] mx-auto'>
              <h2 className='sm:text-[32px] text-[25px] leading-10  mt-2 tobia-normal text-[#252525]' >
                No favorite products found
              </h2>
              <p className='font-light text-[16px] mt-2 leading-5 text-[#252525B8] '>
                You haven’t added any products to your favorites yet. Explore our collection and start adding your favorite items to see them here.
              </p>
              <Link href="/product">

                <Button
                  variant='primary'
                  className='mt-8 font-normal max-w-[182px] mx-auto'

                >
                  View all Products
                </Button>
              </Link>
            </div>

          </div>
        )}

        {/* Grid */}
        {!loading && sorted.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10 sm:gap-y-12 lg:gap-y-16">
              {paginated.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onToggleFavourite={handleToggleFavourite}
                  isUpdating={updatingId === product.id}
                />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}

      </div>
    </div>
  )
}