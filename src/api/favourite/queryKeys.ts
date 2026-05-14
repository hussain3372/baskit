export const favouriteQueryKeys = {
  all: ['favourite'] as const,
  lists: () => [...favouriteQueryKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...favouriteQueryKeys.lists(), filters] as const,
  details: () => [...favouriteQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...favouriteQueryKeys.details(), id] as const,
}
