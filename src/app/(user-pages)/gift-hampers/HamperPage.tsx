'use client'

import ProductListing from '@/components/ProductListing'

type HamperPageProps = {
  categoryId?: string
  occasionName?: string
}

export default function HamperPage({ categoryId, occasionName }: HamperPageProps) {

  console.log('[Gift Hampers] Query params:', {
    occasionName,
    categoryId,
  })

  return (
    <ProductListing
      category="BASKET"
      initialFilters={categoryId ? { category: categoryId } : {}}
      initialSelectedCategoryId={categoryId}
    />
  )
}