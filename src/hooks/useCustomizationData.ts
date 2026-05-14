'use client'

import { useQuery } from '@tanstack/react-query'
import { Customization } from '@/api/customization'
import { customizationQueryKeys } from '@/api/customization/queryKeys'

const customizationApi = new Customization()

type ProductTypeItem = {
  id: string
  code: string
  name: string
  description?: string
}

type ProductSubTypeItem = {
  id: string
  code: string
  name: string
  image_url?: string
  description?: string
  tags?: string[] 
}

type ProductStyleItem = {
  id: string
  name: string
  image_url?: string
}

type ProductSizeItem = {
  id: string
  size_code?: string
  label?: string
  min_items?: number
  max_items?: number
}

type ProductContainerItem = {
  id: string
  name: string
  image?: string
}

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

// Hook to fetch all product types (cached)
export const useProductTypes = () => {
  return useQuery({
    queryKey: customizationQueryKeys.productTypes(),
    queryFn: async () => {
      const response = await customizationApi.getProductTypes<{
        success: boolean
        data: ProductTypeItem[]
      }>()
      return extractArray<ProductTypeItem>(response)
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    refetchOnWindowFocus: false,
  })
}

// Hook to fetch product subtypes for a given type (cached)
export const useProductSubTypes = (productTypeId: string | null) => {
  return useQuery({
    queryKey: customizationQueryKeys.productSubTypes(productTypeId || ''),
    queryFn: async () => {
      if (!productTypeId) return []
      const response = await customizationApi.getProductSubTypes<{
        success: boolean
        data: ProductSubTypeItem[]
      }>(productTypeId)
      return extractArray<ProductSubTypeItem>(response)
    },
    enabled: !!productTypeId,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    refetchOnWindowFocus: false,
  })
}

// Hook to fetch product styles for a given type (cached)
export const useProductStyles = (productTypeId: string | null) => {
  return useQuery({
    queryKey: customizationQueryKeys.productStyle(productTypeId || ''),
    queryFn: async () => {
      if (!productTypeId) return []
      const response = await customizationApi.getProductStyle<{
        success: boolean
        data: ProductStyleItem[]
      }>(productTypeId)
      return extractArray<ProductStyleItem>(response)
    },
    enabled: !!productTypeId,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    refetchOnWindowFocus: false,
  })
}

// Hook to fetch product sizes for a given type (cached)
export const useProductSizes = (productTypeId: string | null) => {
  return useQuery({
    queryKey: customizationQueryKeys.productSize(productTypeId || ''),
    queryFn: async () => {
      if (!productTypeId) return []
      const response = await customizationApi.getProductSize<{
        success: boolean
        data: ProductSizeItem[]
      }>(productTypeId)
      return extractArray<ProductSizeItem>(response)
    },
    enabled: !!productTypeId,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    refetchOnWindowFocus: false,
  })
}

// Hook to fetch product containers for a given type (cached)
export const useProductContainers = (productTypeId: string | null) => {
  return useQuery({
    queryKey: customizationQueryKeys.container(productTypeId || ''),
    queryFn: async () => {
      if (!productTypeId) return []
      const response = await customizationApi.getContainer<{
        success: boolean
        data: ProductContainerItem[]
      }>(productTypeId)
      return extractArray<ProductContainerItem>(response)
    },
    enabled: !!productTypeId,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    gcTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    refetchOnWindowFocus: false,
  })
}

// Hook to fetch catalog items for a given subtype (not prefetched, so shorter cache)
export const useCatalogItems = (subtypeId: string | null) => {
  return useQuery({
    queryKey: customizationQueryKeys.catalogItems(subtypeId || ''),
    queryFn: async () => {
      if (!subtypeId) return { grouped: {}, data: [] }
      const response = await customizationApi.getCatalogItems<unknown>(subtypeId)
      return response || { grouped: {}, data: [] }
    },
    enabled: !!subtypeId,
    staleTime: 5 * 60 * 1000, // 5 minutes (items change more frequently)
    gcTime: 15 * 60 * 1000, // 15 minutes
    refetchOnWindowFocus: false,
  })
}
