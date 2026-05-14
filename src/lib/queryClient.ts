import { QueryClient } from '@tanstack/react-query'

const STATIC_STALE_TIME = 24 * 60 * 60 * 1000 // 24 hours
const STATIC_GC_TIME = 7 * 24 * 60 * 60 * 1000 // 7 days

export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Cache data for longer periods by default
        gcTime: STATIC_GC_TIME,
        // Mark as stale after 24 hours for products/categories
        staleTime: STATIC_STALE_TIME,
        // Retry failed requests once with exponential backoff
        retry: 1,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        // Don't throw errors automatically - handle in component
        throwOnError: false,
        // Disable aggressive refetching
        refetchOnWindowFocus: false,
        refetchOnMount: false,
      },
      mutations: {
        retry: 1,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        throwOnError: false,
      },
    },
  })
}

// Create a singleton instance for client-side usage
let queryClientInstance: QueryClient | undefined

export const getQueryClient = () => {
  if (typeof window === 'undefined') {
    // Server: always create a new instance
    return createQueryClient()
  }

  // Client: use singleton
  if (!queryClientInstance) {
    queryClientInstance = createQueryClient()
  }

  return queryClientInstance
}
