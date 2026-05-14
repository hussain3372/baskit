import React from 'react'
import { basketSummaryMetadata } from '@/lib/siteMetadata'
import BasketSummary from './BaksetSummary'

export const metadata = basketSummaryMetadata
export default function page() {
  return (
    <div>
   <BasketSummary />
    </div>
  )
}
