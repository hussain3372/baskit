'use client'

import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { prefetchBackgroundAPIs } from '@/api/core/prefetch'

export default function HomePrefetcher() {
  const queryClient = useQueryClient()
  const { user, isAuthenticated } = useAuth()

  useEffect(() => {
    const timer = setTimeout(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      prefetchBackgroundAPIs(queryClient, { user, isAuthenticated } as any)
    }, 1500)

    return () => clearTimeout(timer)
  }, [queryClient, user, isAuthenticated])

  return null
}
