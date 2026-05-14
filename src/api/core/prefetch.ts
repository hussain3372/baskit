'use client'

import { QueryClient } from '@tanstack/react-query'
import { UserProduct } from '@/api/userProducts'
import { userProductsQueryKeys } from '@/api/userProducts/queryKeys'
import { productFiltersQueryKeys } from '@/api/userProducts/productFiltersQueryKeys'
import { addressesQueryKeys } from '@/api/addresses/queryKeys'
import { favouriteQueryKeys } from '@/api/favourite/queryKeys'
import { customizationQueryKeys } from '@/api/customization/queryKeys'
import type { AuthState } from '@/api/auth/types'

const extractArray = <T,>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[]

  if (payload && typeof payload === 'object') {
    const obj = payload as { data?: unknown }
    if (Array.isArray(obj.data)) return obj.data as T[]

    if (obj.data && typeof obj.data === 'object') {
      const nested = obj.data as { data?: unknown }
      if (Array.isArray(nested.data)) return nested.data as T[]
    }
  }

  return []
}

/**
 * Prefetch background APIs after page content loads
 * 
 * Strategy:
 * - Prefetch public APIs (products, filters) for ALL users
 * - Prefetch user-specific APIs (addresses, favorites) only for authenticated users
 * - Warm up common product variations (all products, bouquets, baskets)
 * 
 * This runs ~1.5s after home page mounts to avoid competing with critical rendering
 */
export const prefetchBackgroundAPIs = async (
  queryClient: QueryClient,
  authState: AuthState | null | undefined
) => {
  try {
    const userProductApi = new UserProduct()

    // Public APIs - prefetch for all users (guest or authenticated)
    const publicPrefetches = [
      // Prefetch top-selling products (home page)
      queryClient.prefetchQuery({
        queryKey: userProductsQueryKeys.list({ topselling: true }),
        queryFn: () =>
          userProductApi.getUserProducts({ topselling: true }),
        staleTime: 24 * 60 * 60 * 1000,
      }),

      // Prefetch all products (general products page)
      queryClient.prefetchQuery({
        queryKey: userProductsQueryKeys.list({}),
        queryFn: () =>
          userProductApi.getUserProducts({}),
        staleTime: 24 * 60 * 60 * 1000,
      }),

      // Prefetch bouquets (bouquets page)
      queryClient.prefetchQuery({
        queryKey: userProductsQueryKeys.list({ product_type: 'BOUQUET' }),
        queryFn: () =>
          userProductApi.getUserProducts({ product_type: 'BOUQUET' }),
        staleTime: 24 * 60 * 60 * 1000,
      }),

      // Prefetch baskets/gift hampers (baskets page)
      queryClient.prefetchQuery({
        queryKey: userProductsQueryKeys.list({ product_type: 'BASKET' }),
        queryFn: () =>
          userProductApi.getUserProducts({ product_type: 'BASKET' }),
        staleTime: 24 * 60 * 60 * 1000,
      }),

      // Prefetch product filters (all product pages)
      queryClient.prefetchQuery({
        queryKey: productFiltersQueryKeys.list(),
        queryFn: () => userProductApi.getProductFilters(),
        staleTime: 24 * 60 * 60 * 1000,
      }),

      // Prefetch bouquet-specific filters
      queryClient.prefetchQuery({
        queryKey: productFiltersQueryKeys.list('bouquet'),
        queryFn: () => userProductApi.getProductFilters('bouquet'),
        staleTime: 24 * 60 * 60 * 1000,
      }),

      // Prefetch basket-specific filters
      queryClient.prefetchQuery({
        queryKey: productFiltersQueryKeys.list('basket'),
        queryFn: () => userProductApi.getProductFilters('basket'),
        staleTime: 24 * 60 * 60 * 1000,
      }),
    ]

    await Promise.all(publicPrefetches)

    // User-specific APIs - only prefetch for authenticated users
    if (authState?.isAuthenticated && authState?.user?.data?.id) {
      // Dynamically import API modules to avoid circular dependencies
      const { AddressApi } = await import('@/api/addresses')
      const { Favourite } = await import('@/api/favourite')

      const addressApi = new AddressApi()
      const favouriteApi = new Favourite()

      const userSpecificPrefetches = [
        // Prefetch user addresses
        queryClient.prefetchQuery({
          queryKey: addressesQueryKeys.list(),
          queryFn: () => addressApi.getAddresses(),
        }),

        // Prefetch user favorites
        queryClient.prefetchQuery({
          queryKey: favouriteQueryKeys.list(),
          queryFn: () => favouriteApi.getFavourites(),
        }),
      ]

      await Promise.all(userSpecificPrefetches)
    }

    // Prefetch customization APIs for get-a-quote and bouquet-customization pages
    try {
      const { Customization } = await import('@/api/customization')
      const customizationApi = new Customization()

      // Prefetch product types (BASKET for get-a-quote, BOUQUET for bouquet-customization)
      const productTypesPromise = queryClient.prefetchQuery({
        queryKey: customizationQueryKeys.productTypes(),
        queryFn: async () => {
          const response = await customizationApi.getProductTypes()
          return extractArray(response)
        },
        staleTime: 24 * 60 * 60 * 1000, // 24 hours
      })

      // We'll fetch these after getting product types
      const customizationPrefetches = [productTypesPromise]

      await Promise.all(customizationPrefetches)
    } catch (error) {
      console.warn('[Prefetch] Customization API prefetch failed (non-critical):', error)
    }

    console.log('[Prefetch] Background APIs loaded successfully')
  } catch (error) {
    // Silently fail - prefetch is not critical to UX
    console.warn('[Prefetch] Background API prefetch failed (non-critical):', error)
  }
}

/**
 * Optional: Prefetch specific product details
 * Useful for product carousel or featured items
 */
export const prefetchProductDetail = async (
  queryClient: QueryClient,
  productId: string
) => {
  try {
    const userProductApi = new UserProduct()
    await queryClient.prefetchQuery({
      queryKey: ['productDetail', productId],
      queryFn: () => userProductApi.getProductById(productId),
    })
  } catch (error) {
    console.warn(`[Prefetch] Failed to prefetch product ${productId}:`, error)
  }
}

/**
 * Prefetch customization APIs for get-a-quote and bouquet-customization pages
 * This loads product types, subtypes, styles, sizes, and containers upfront
 */
export const prefetchCustomizationAPIs = async (queryClient: QueryClient) => {
  try {
    const { Customization } = await import('@/api/customization')
    const customizationApi = new Customization()

    // First, prefetch product types using query factory
    await queryClient.prefetchQuery({
      queryKey: customizationQueryKeys.productTypes(),
      queryFn: async () => {
        const response = await customizationApi.getProductTypes()
        return extractArray(response)
      },
    })

    // Fetch product types to get BASKET and BOUQUET IDs
    const productTypesData = await customizationApi.getProductTypes()
    const types = extractArray<{ id?: string; code?: string }>(productTypesData)

    // Find BASKET and BOUQUET type IDs
    const basketType = types.find((t: any) => t.code === 'BASKET')
    const bouquetType = types.find((t: any) => t.code === 'BOUQUET')

    const typeIds = [basketType?.id, bouquetType?.id].filter(Boolean)

    // Prefetch sub-types, styles, sizes, and containers for both BASKET and BOUQUET
    const customizationPrefetches = typeIds.map((typeId) =>
      Promise.allSettled([
        queryClient.prefetchQuery({
          queryKey: customizationQueryKeys.productSubTypes(typeId as string),
          queryFn: async () => {
            const response = await customizationApi.getProductSubTypes(typeId as string)
            return extractArray(response)
          },
        }),
        queryClient.prefetchQuery({
          queryKey: customizationQueryKeys.productStyle(typeId as string),
          queryFn: async () => {
            const response = await customizationApi.getProductStyle(typeId as string)
            return extractArray(response)
          },
        }),
        queryClient.prefetchQuery({
          queryKey: customizationQueryKeys.productSize(typeId as string),
          queryFn: async () => {
            const response = await customizationApi.getProductSize(typeId as string)
            return extractArray(response)
          },
        }),
        queryClient.prefetchQuery({
          queryKey: customizationQueryKeys.container(typeId as string),
          queryFn: async () => {
            const response = await customizationApi.getContainer(typeId as string)
            return extractArray(response)
          },
        }),
      ])
    )

    await Promise.all(customizationPrefetches.flat())
    console.log('[Prefetch] Customization APIs loaded successfully')
  } catch (error) {
    console.warn('[Prefetch] Customization API prefetch failed (non-critical):', error)
  }
}
