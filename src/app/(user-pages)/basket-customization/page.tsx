import React from 'react'
import { basketCustomizationMetadata } from '@/lib/siteMetadata'
import QoutePage from './QoutePage'

export const metadata = basketCustomizationMetadata
export default function page() {
  return (
    <div>
       <QoutePage />
    </div>
  )
}
