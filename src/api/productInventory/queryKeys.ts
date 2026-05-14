export const productInventoryQueryKeys = {
  all: ['productInventory'] as const,
  lists: () => [...productInventoryQueryKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...productInventoryQueryKeys.lists(), filters] as const,
  details: () => [...productInventoryQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...productInventoryQueryKeys.details(), id] as const,
}
