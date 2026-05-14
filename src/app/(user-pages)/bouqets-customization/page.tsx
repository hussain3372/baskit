import React from 'react'
import { bouquetCustomizationMetadata } from '@/lib/siteMetadata'
import BouqetsCustomizePage from './BouqetsCustomizePage'

export const metadata = bouquetCustomizationMetadata
export default function page() {
  return (
    <div>
    <BouqetsCustomizePage />
    </div>
  )
}
