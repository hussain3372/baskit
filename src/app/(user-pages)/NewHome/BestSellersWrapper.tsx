'use client'

import dynamic from 'next/dynamic'
import SkeletonBestSellers from '@/components/ui/SkeletonBestSellers'

const BestSellers = dynamic(() => import('./BestSellers'), {
  ssr: true,
  loading: () => <SkeletonBestSellers />,
})

export default function BestSellersWrapper() {
  return <BestSellers />
}
