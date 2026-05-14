'use client'

import { useQueryClient } from '@tanstack/react-query'
import { productQueryKeys } from '@/api/products/queryKeys'
import { userProductsQueryKeys } from '@/api/userProducts/queryKeys'
import { authQueryKeys } from '@/api/auth/queryKeys'
import { addressesQueryKeys } from '@/api/addresses/queryKeys'
import { favouriteQueryKeys } from '@/api/favourite/queryKeys'
import { orderQueryKeys } from '@/api/order/queryKeys'
import { dashboardQueryKeys } from '@/api/dashboard/queryKeys'
import { customizationQueryKeys } from '@/api/customization/queryKeys'

export const useInvalidateProducts = () => {
  const queryClient = useQueryClient()
  return {
    invalidateProductsList: () =>
      queryClient.invalidateQueries({ queryKey: productQueryKeys.lists() }),
    invalidateProductDetail: (id: string) =>
      queryClient.invalidateQueries({ queryKey: productQueryKeys.detail(id) }),
    invalidateAllProducts: () =>
      queryClient.invalidateQueries({ queryKey: productQueryKeys.all }),
  }
}

export const useInvalidateUserProducts = () => {
  const queryClient = useQueryClient()
  return {
    invalidateUserProductsList: () =>
      queryClient.invalidateQueries({ queryKey: userProductsQueryKeys.lists() }),
    invalidateUserProductDetail: (id: string) =>
      queryClient.invalidateQueries({ queryKey: userProductsQueryKeys.detail(id) }),
    invalidateAllUserProducts: () =>
      queryClient.invalidateQueries({ queryKey: userProductsQueryKeys.all }),
  }
}

export const useInvalidateAddresses = () => {
  const queryClient = useQueryClient()
  return {
    invalidateAddressesList: () =>
      queryClient.invalidateQueries({ queryKey: addressesQueryKeys.lists() }),
    invalidateAddressDetail: (id: string) =>
      queryClient.invalidateQueries({ queryKey: addressesQueryKeys.detail(id) }),
    invalidateAllAddresses: () =>
      queryClient.invalidateQueries({ queryKey: addressesQueryKeys.all }),
  }
}

export const useInvalidateFavourites = () => {
  const queryClient = useQueryClient()
  return {
    invalidateFavouritesList: () =>
      queryClient.invalidateQueries({ queryKey: favouriteQueryKeys.lists() }),
    invalidateFavouriteDetail: (id: string) =>
      queryClient.invalidateQueries({ queryKey: favouriteQueryKeys.detail(id) }),
    invalidateAllFavourites: () =>
      queryClient.invalidateQueries({ queryKey: favouriteQueryKeys.all }),
  }
}

export const useInvalidateOrders = () => {
  const queryClient = useQueryClient()
  return {
    invalidateUserOrders: () =>
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrders() }),
    invalidateUserOrderDetail: (orderId: string) =>
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrderDetail(orderId) }),
    invalidateAllOrders: () =>
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.all }),
  }
}

export const useInvalidateAuth = () => {
  const queryClient = useQueryClient()
  return {
    invalidateCurrentAuth: () =>
      queryClient.invalidateQueries({ queryKey: authQueryKeys.current() }),
    invalidateAuthProfile: () =>
      queryClient.invalidateQueries({ queryKey: authQueryKeys.profile() }),
    invalidateAllAuth: () =>
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
  }
}

export const useInvalidateDashboard = () => {
  const queryClient = useQueryClient()
  return {
    invalidateDashboard: () =>
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
  }
}

export const useInvalidateCustomization = () => {
  const queryClient = useQueryClient()
  return {
    invalidateCustomizationList: () =>
      queryClient.invalidateQueries({ queryKey: customizationQueryKeys.lists() }),
    invalidateCustomizationDetail: (id: string) =>
      queryClient.invalidateQueries({ queryKey: customizationQueryKeys.detail(id) }),
    invalidateAllCustomization: () =>
      queryClient.invalidateQueries({ queryKey: customizationQueryKeys.all }),
  }
}

/**
 * Batch invalidation hook for common mutation patterns
 * Use this for mutations that affect multiple query domains
 */
export const useInvalidateRelated = () => {
  const queryClient = useQueryClient()

  return {
    // When user adds/removes favorite, invalidate favorites, user products, and product details
    afterFavouriteMutation: (productIds?: string[]) => {
      queryClient.invalidateQueries({ queryKey: favouriteQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: userProductsQueryKeys.all })
      if (productIds) {
        productIds.forEach((id) => {
          queryClient.invalidateQueries({ queryKey: productQueryKeys.detail(id) })
          queryClient.invalidateQueries({ queryKey: userProductsQueryKeys.detail(id) })
        })
      }
    },

    // When user creates/updates address, invalidate addresses and orders (addresses shown on orders)
    afterAddressMutation: () => {
      queryClient.invalidateQueries({ queryKey: addressesQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrders() })
    },

    // When user creates order, invalidate orders and user products (inventory)
    afterOrderMutation: () => {
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrders() })
      queryClient.invalidateQueries({ queryKey: userProductsQueryKeys.all })
    },

    // When user updates profile/auth, invalidate auth, profile, orders, and favorites
    afterAuthMutation: () => {
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: orderQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: favouriteQueryKeys.all })
    },

    // Admin: When product created/updated, invalidate products and dashboard
    afterProductMutation: () => {
      queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: userProductsQueryKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all })
    },
  }
}
