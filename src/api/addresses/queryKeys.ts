export const addressesQueryKeys = {
  all: ['addresses'] as const,
  lists: () => [...addressesQueryKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...addressesQueryKeys.lists(), filters] as const,
  details: () => [...addressesQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...addressesQueryKeys.details(), id] as const,
}
