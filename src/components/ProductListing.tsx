'use client'

import React, { useState, useCallback, useMemo } from 'react'
import ProductGrid from '@/components/ui/ProductGrid'
import { Funnel } from 'lucide-react'
import type { ProductSortKey, UserProductsQueryParams } from '@/api/userProducts/types'
import { useUserProducts } from '@/hooks/useUserProducts'
import { useProductFilters } from '@/hooks/useProductFilters'
import Filters from '@/app/(user-pages)/product/Filters'

interface ProductListingProps {
  category?: 'BOUQUET' | 'BASKET' | 'GIFT_HAMPER'
  title?: string
  initialFilters?: Partial<UserProductsQueryParams>
  initialSelectedCategoryId?: string
}

const areQueryParamsEqual = (
  a: UserProductsQueryParams,
  b: UserProductsQueryParams
) => {
  return (
    a.product_type === b.product_type &&
    a.category === b.category &&
    a.topselling === b.topselling &&
    a.search === b.search &&
    a.min_price === b.min_price &&
    a.max_price === b.max_price &&
    a.filter === b.filter &&
    a.newest === b.newest &&
    a.price_high_to_low === b.price_high_to_low &&
    a.price_low_to_high === b.price_low_to_high &&
    a.style === b.style &&
    a.rating === b.rating &&
    a.size === b.size &&
    a.stock_status === b.stock_status &&
    (a as any).product_sub_type_id === (b as any).product_sub_type_id
  )
}

export default function ProductListing({
  category,
  title,
  initialFilters = {},
  initialSelectedCategoryId,
}: ProductListingProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sortBy, setSortBy] = useState<ProductSortKey>(
    (initialFilters.filter as ProductSortKey) ?? 'newest'
  )

  const productType =
    category === 'BASKET'
      ? 'BASKET'
      : category === 'BOUQUET'
        ? 'BOUQUET'
        : undefined

  const { data: filterData, isLoading: filtersLoading } = useProductFilters(
    productType?.toLowerCase() as 'bouquet' | 'basket' | undefined,
    true
  )

  const baseQueryParams = useMemo<UserProductsQueryParams>(
    () => ({
      ...(productType ? { product_type: productType } : {}),
      ...initialFilters,
      filter: (initialFilters.filter as ProductSortKey) ?? sortBy,
    }),
    [productType, initialFilters, sortBy]
  )

  const [queryParams, setQueryParams] =
    useState<UserProductsQueryParams>(baseQueryParams)

  const {
    data: products,
    isLoading: productsLoading,
    isFetching: productsFetching,
    isError: productsError,
    refetch: refetchProducts,
  } = useUserProducts(queryParams)

  const shouldShowLoadingSkeleton = productsLoading

  const handleFiltersChange = useCallback(
    (filters: UserProductsQueryParams) => {
      const nextQueryParams: UserProductsQueryParams = {
        ...baseQueryParams,
        ...filters,
      }

      setQueryParams((prev) =>
        areQueryParamsEqual(prev, nextQueryParams) ? prev : nextQueryParams
      )
    },
    [baseQueryParams]
  )

  const handleResetFilters = useCallback(() => {
    setQueryParams((prev) =>
      areQueryParamsEqual(prev, baseQueryParams) ? prev : baseQueryParams
    )
  }, [baseQueryParams])

  const handleSortChange = useCallback((value: ProductSortKey) => {
    setSortBy(value)
    setQueryParams((prev) => {
      const nextQueryParams: UserProductsQueryParams = {
        ...prev,
        filter: value,
        newest: undefined,
        price_high_to_low: undefined,
        price_low_to_high: undefined,
      }

      return areQueryParamsEqual(prev, nextQueryParams) ? prev : nextQueryParams
    })
  }, [])

  const displayTitle = useMemo(() => {
    if (title) return title
    if (!category) return `Top Selling (${products.length})`

    const categoryName = category === 'BASKET' ? 'Gift Hampers' : 'Bouquets'
    return `${categoryName} (${products.length})`
  }, [title, category, products.length])

  const subtypeLabel =
    productType === 'BASKET'
      ? 'Baskit collection'
      : productType === 'BOUQUET'
        ? 'Bouquet collection'
        : undefined

  const filtersProps = {
    categories: filterData.categories,
    productTypes: filterData.product_types,
    subtypes: filterData.subtypes,
    subtypeLabel,
    sizes: filterData.sizes,
    onFiltersChange: handleFiltersChange,
    isOpen: filtersOpen,
    onclose: () => setFiltersOpen(false),
    initialSelectedCategoryId:
      initialSelectedCategoryId ??
      (typeof initialFilters.category === 'string' ? initialFilters.category : undefined),
  }

  return (
    <div>
      <div className="flex sm:items-start sm:flex-row flex-col sm:gap-8 px-2 sm:px-12 py-10 sm:py-20 max-w-[1440px] m-auto">
        <button
          className="sm:hidden self-start flex items-center gap-2 text-[#252525] text-sm border border-[#393A1B3D] rounded-md px-3 py-2"
          onClick={() => setFiltersOpen(true)}
        >
          Filters
          <Funnel width={20} height={20} color="#252525B8" />
        </button>
        <Filters {...filtersProps} />
        {/* Desktop sticky filters */}
        {/* <div className="hidden sm:block sm:sticky sm:top-20 sm:self-start w-[253px] sm:max-h-[calc(100vh-5rem)] sm:overflow-y-auto scrollbar-hide shrink-0">
          <Filters
            categories={filterData.categories}
            productTypes={filterData.product_types}
            subtypes={filterData.subtypes}
            subtypeLabel={productType === 'BASKET' ? 'Baskit collection' : productType === 'BOUQUET' ? 'Bouquet collection' : undefined}
            sizes={filterData.sizes}
            onFiltersChange={handleFiltersChange}
            isOpen={filtersOpen}
            onclose={() => setFiltersOpen(false)}
          />
        </div> */}

        <div className="w-full">
          <div className="flex items-center justify-between mb-6">
            {/* <h1 className="text-2xl font-semibold text-gray-800">{displayTitle}</h1> */}
            {productsFetching && !shouldShowLoadingSkeleton && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                Updating...
              </div>
            )}
          </div>

          {productsError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
              <span className="text-red-800">Failed to load products. Please try again.</span>
              <button
                onClick={() => refetchProducts()}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          <ProductGrid
            products={products}
            isLoading={shouldShowLoadingSkeleton}
            title={displayTitle}
            onRefresh={() => {
              void refetchProducts()
            }}
            onResetEmptyState={handleResetFilters}
            sortBy={sortBy}
            onSortChange={handleSortChange}
          />
        </div>
      </div>
    </div>
  )
}
