import React from 'react'
import { productsMetadata } from '@/lib/siteMetadata'
import Herosection from './Herosection'
import ProductPage from './ProductPage'

export const metadata = productsMetadata

const page = () => {
  return (
    <div>
      <Herosection />
      <ProductPage />
    </div>
  )
}

export default page