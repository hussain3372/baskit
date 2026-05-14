'use client'

import { useCallback, useMemo, useState } from 'react'
import AllProducts from './Products'
import Filters from './Filters'
import { Funnel } from 'lucide-react'
import type { ProductSortKey, UserProductsQueryParams } from '@/api/userProducts/types'
import { useProductFilters } from '@/hooks/useProductFilters'
import { useUserProducts } from '@/hooks/useUserProducts'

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
    a.size === b.size
  )
}

const ProductPage = () => {
  const [queryParams, setQueryParams] = useState<UserProductsQueryParams>({})
  const [sortBy, setSortBy] = useState<ProductSortKey>('newest')
  const [filtersOpen, setFiltersOpen] = useState(false)

  // const { data: filterData } = useProductFilters(undefined, true)

  // get and merge all the filters
  const { data: filterData } = useProductFilters(undefined, true)
  const { data: bouquetData } = useProductFilters('bouquet', true)
  const { data: basketData } = useProductFilters('basket', true)

const mergedSubtypes = useMemo(() => {
  const bouquet = (bouquetData.subtypes || []).map((s: any) => ({ ...s, product_type: 'BOUQUET' }))
  const basket = (basketData.subtypes || []).map((s: any) => ({ ...s, product_type: 'BASKET' }))
  return [...bouquet, ...basket]
}, [bouquetData.subtypes, basketData.subtypes])   

  const {
    data: products,
    isLoading: productsLoading,
    isFetching: productsFetching,
    isPlaceholderData: productsPlaceholder,
    isError: productsError,
    refetch: refetchProducts,
  } = useUserProducts(queryParams)

  const handleFiltersChange = useCallback((filters: UserProductsQueryParams) => {
    setQueryParams((prev) => {
      const nextQueryParams = { ...filters }
      return areQueryParamsEqual(prev, nextQueryParams) ? prev : nextQueryParams
    })
  }, [])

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

  const isInitialLoad =
    (productsLoading || (productsFetching && products.length === 0)) && !productsError
  const showGridFetching = productsFetching && !productsLoading && products.length > 0
  const loadErrorEmpty = Boolean(productsError) && products.length === 0 && !productsPlaceholder

  return (
    <div>
      <div className="flex sm:items-start sm:flex-row flex-col gap-8 px-2 sm:px-12   py-20 max-w-[1440px] m-auto">
        <button
          className="sm:hidden self-start flex items-center gap-2 text-[#252525] text-sm border border-[#393A1B3D] rounded-md px-3 py-2"
          onClick={() => setFiltersOpen(true)}
        >
          Filters
          <Funnel width={20} height={20} color="#252525B8" />
        </button>

        <div>
          <Filters
            categories={filterData.categories}
            productTypes={filterData.product_types}
            sizes={filterData.sizes}
            subtypes={mergedSubtypes}
            subtypeLabel="Collections"
            onFiltersChange={handleFiltersChange}
            isOpen={filtersOpen}
            onclose={() => setFiltersOpen(false)}
          />
        </div>

        <div className="w-full">
          {productsError && products.length > 0 && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span>Couldn&apos;t refresh the list. Showing the last loaded results.</span>
              <button
                type="button"
                onClick={() => void refetchProducts()}
                className="shrink-0 rounded-md bg-amber-900 px-3 py-1.5 text-white transition hover:bg-amber-800"
              >
                Retry
              </button>
            </div>
          )}

          <AllProducts
            products={products}
            isLoading={isInitialLoad}
            isFetching={showGridFetching}
            loadError={loadErrorEmpty}
            onRefresh={() => {
              void refetchProducts()
            }}
            onRetry={() => {
              void refetchProducts()
            }}
            sortBy={sortBy}
            onSortChange={handleSortChange}
          />
        </div>
      </div>
    </div>
  )
}

export default ProductPage