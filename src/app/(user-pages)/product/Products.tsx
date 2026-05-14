import ProductGrid from '@/components/ui/ProductGrid'
import type { ApiProduct, ProductSortKey } from '@/api/userProducts/types'

type AllProductsProps = {
  products: ApiProduct[]
  isLoading?: boolean
  isFetching?: boolean
  loadError?: boolean
  onRefresh?: () => void | Promise<void>
  onRetry?: () => void | Promise<void>
  sortBy?: ProductSortKey
  onSortChange?: (value: ProductSortKey) => void
}

const AllProducts = ({
  products,
  isLoading = false,
  isFetching = false,
  loadError = false,
  onRefresh,
  onRetry,
  sortBy,
  onSortChange,
}: AllProductsProps) => {
  return (
    <ProductGrid
      products={products}
      isLoading={isLoading}
      isFetching={isFetching}
      loadError={loadError}
      onRefresh={onRefresh}
      onRetry={onRetry}
      sortBy={sortBy}
      onSortChange={onSortChange}
    />
  )
}

export default AllProducts