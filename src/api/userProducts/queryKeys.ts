export const userProductsQueryKeys = {
  all: ['userProducts'] as const,
  lists: () => [...userProductsQueryKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...userProductsQueryKeys.lists(), filters] as const,
  details: () => [...userProductsQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...userProductsQueryKeys.details(), id] as const,
}
