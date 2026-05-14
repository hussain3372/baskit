import React from 'react'
import { bouquetSummaryMetadata } from '@/lib/siteMetadata'
import BouqetsSummary from './BouqetsSummary'

export const metadata = bouquetSummaryMetadata
export default function page() {
  return (
    <div>
      <BouqetsSummary />
    </div>
  )
}
