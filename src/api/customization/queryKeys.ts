export const customizationQueryKeys = {
  all: ['customization'] as const,
  lists: () => [...customizationQueryKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...customizationQueryKeys.lists(), filters] as const,
  details: () => [...customizationQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...customizationQueryKeys.details(), id] as const,
  productTypes: () => [...customizationQueryKeys.all, 'productTypes'] as const,
  productSubTypes: (productTypeId: string) => [...customizationQueryKeys.all, 'productSubTypes', productTypeId] as const,
  productStyle: (productTypeId: string) => [...customizationQueryKeys.all, 'productStyle', productTypeId] as const,
  productSize: (productTypeId: string) => [...customizationQueryKeys.all, 'productSize', productTypeId] as const,
  container: (productTypeId: string) => [...customizationQueryKeys.all, 'container', productTypeId] as const,
  catalogItems: (subtypeId: string) => [...customizationQueryKeys.all, 'catalogItems', subtypeId] as const,
}
