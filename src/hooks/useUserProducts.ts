'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { UserProduct } from '@/api/userProducts'
import { userProductsQueryKeys } from '@/api/userProducts/queryKeys'
import type { ApiProduct, UserProductsQueryParams } from '@/api/userProducts/types'

const userProductApi = new UserProduct()

export function useUserProducts(queryParams?: UserProductsQueryParams, enabled = true) {
  const queryKey = userProductsQueryKeys.list(queryParams)

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      return await userProductApi.getUserProducts(queryParams)
    },
    enabled,
    placeholderData: keepPreviousData,
    // Inherit long stale/gc times from global config
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000),
  })

  return {
    data: (query.data ?? []) as ApiProduct[],
    isLoading: query.isPending,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    error: query.error,
    refetch: query.refetch,
    isError: query.isError,
  }
}
