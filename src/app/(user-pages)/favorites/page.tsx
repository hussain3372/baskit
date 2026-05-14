import React from 'react'
import { favouriteMetadata } from '@/lib/siteMetadata'
import FavoritePage from './FavoritePage'

export const metadata = favouriteMetadata
export default function page() {
  return (
    <div>
      <FavoritePage />
    </div>
  )
}
