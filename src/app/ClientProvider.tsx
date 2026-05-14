'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import { type ReactNode, useEffect, useState } from 'react'
import { getQueryClient } from '@/lib/queryClient'

export function ClientProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => getQueryClient())
  const [persister, setPersister] = useState<ReturnType<typeof createSyncStoragePersister> | null>(null)

  useEffect(() => {
    setPersister(
      createSyncStoragePersister({
        storage: window.localStorage,
        key: 'BASKIT_OFFLINE_CACHE',
      })
    )
  }, [])

  if (!persister) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        buster: 'v1',
      }}
    >
      {children}
    </PersistQueryClientProvider>
  )
}
