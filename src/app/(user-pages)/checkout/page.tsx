import React from 'react'
import { checkoutMetadata } from '@/lib/siteMetadata'
import CheckoutPage from './CheckoutPage'

export const metadata = checkoutMetadata
export default function page() {
  return (
    <div>
        <CheckoutPage />
    </div>
  )
}
