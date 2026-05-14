'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { UserProduct } from '@/api/userProducts'
import { productFiltersQueryKeys } from '@/api/userProducts/productFiltersQueryKeys'
import type { ProductFiltersData } from '@/api/userProducts/types'

const userProductApi = new UserProduct()

export function useProductFilters(productType?: 'bouquet' | 'basket', enabled = true) {
  const queryKey = productFiltersQueryKeys.list(productType)

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const [filters, subtypes] = await Promise.all([
        userProductApi.getProductFilters(productType),
        productType ? userProductApi.getProductSubtypes(productType) : Promise.resolve([]),
      ])

      // If productType is provided, remove that category (e.g., 'BASKET' or 'BOUQUET') from categories
      const normalizedType = productType ? productType.toLowerCase() : undefined
      const filteredCategories = (filters.categories || []).filter((c) => {
        if (!normalizedType) return true
        return c.name.trim().toLowerCase() !== normalizedType
      })

      return {
        ...filters,
        categories: filteredCategories,
        subtypes: subtypes || [],
      }
    },
    enabled,
    placeholderData: keepPreviousData,
    // Inherit long stale/gc times from global config
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000),
  })

  return {
    data: query.data || ({ product_types: [], categories: [], sizes: [], subtypes: [] } as any),
    isLoading: query.isPending,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    error: query.error,
    refetch: query.refetch,
    isError: query.isError,
  }
}
