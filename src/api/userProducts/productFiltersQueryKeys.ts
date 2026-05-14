export const productFiltersQueryKeys = {
  all: ['productFilters'] as const,
  lists: () => [...productFiltersQueryKeys.all, 'list'] as const,
  list: (productType?: string) => [...productFiltersQueryKeys.lists(), productType ?? 'all'] as const,
}
