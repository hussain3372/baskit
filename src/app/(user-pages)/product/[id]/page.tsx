import { notFound } from 'next/navigation'
import { unstable_cache } from 'next/cache'
import { productDetails } from '../../../../../data/productDetails'
import ProductDetailPageClient from '@/components/shop/ProductDetailPageClient'
import { UserProduct } from '@/api/userProducts'
import type { ApiProduct } from '@/api/userProducts/types'
import { formatPrice, parsePriceValue } from '@/utils/cart'
import { generateProductMetadata } from '@/lib/siteMetadata'
import JsonLd from '@/components/common/JsonLd'

interface PageProps {
  params: Promise<{ id: string }>
}

type ProductDetailApi = ApiProduct & {
  slug?: string
  is_discount?: boolean
  discount_percentage?: string | number | null
  discount_price?: string | null
  product_type_id?: string | number
  product_type?: {
    id?: string | number
    name?: string
  }
  items?: Array<{
    id: string
    name: string
    quantity: number
  }>
  media?: Array<{
    id?: string
    media_url?: string | null
    type?: string
  }>
  sizes?: Array<{
    id: string
    size_code: string
    label: string
    price: string
    compare_at_price?: string
    discount_price?: string | null
    discount_percentage?: string | number | null
    is_discount?: boolean
    is_active?: boolean
    fillers?: string[]
    colors?: {
      decorative_colors?: string[]
      net?: string[]
      product_color?: string[]
      ribbon?: string[]
      wrap_color?: string[]
      basket_color?: string[]
      glitter?: string[]
    }
  }>
}

const toAbsoluteMediaUrl = (url?: string | null) => {
  if (!url) return null
  if (url.startsWith('http://') || url.startsWith('https://')) return url

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
  return `${apiBase}${url.startsWith('/') ? url : `/${url}`}`
}

const toPriceLabel = (price?: string | null) => {
  if (!price) return ''

  const numericPrice = parsePriceValue(price)
  return /\d/.test(price) ? formatPrice(numericPrice) : price
}

const DETAIL_CACHE_REVALIDATE_SECONDS = 120
const RELATED_CACHE_REVALIDATE_SECONDS = 120

const getCachedProductDetail = unstable_cache(
  async (productId: string) => {
    const userProductApi = new UserProduct()
    return userProductApi.getProductById(productId) as Promise<ProductDetailApi>
  },
  ['product-detail-by-id'],
  { revalidate: DETAIL_CACHE_REVALIDATE_SECONDS }
)

const getCachedRelatedProducts = unstable_cache(
  async (productTypeId?: string) => {
    if (!productTypeId) {
      console.log('[Related Products Cache] Skipping fetch, missing product_type_id', {
        productTypeId,
      })
      return []
    }

    const userProductApi = new UserProduct()
    console.log('[Related Products Cache] Miss or revalidate, fetching from API', { productTypeId })
    const groupedProducts = await userProductApi.getRelatedProducts(productTypeId)

    console.log('[Related Products API] Flat response items:', groupedProducts)

    const mapped = groupedProducts.slice(0, 3).map((product) => {
      const relatedProduct = product as ApiProduct

      return {
        id: String(relatedProduct.id),
        image: toAbsoluteMediaUrl(relatedProduct.image_url || relatedProduct.base_image_url),
        slug: String(relatedProduct.slug || relatedProduct.id),
        name: relatedProduct.name,
        description: relatedProduct.short_description || relatedProduct.description || '',
        // Prefer price from sizes[0] when available
        price: toPriceLabel(
          (relatedProduct.sizes && relatedProduct.sizes[0] && relatedProduct.sizes[0].price) ||
          relatedProduct.price
        ),
        compare_at_price:
          (relatedProduct.sizes &&
            relatedProduct.sizes[0] &&
            relatedProduct.sizes[0].compare_at_price) ||
          relatedProduct.compare_at_price,
        is_discount: Boolean(relatedProduct.is_discount),
        discount_percentage: relatedProduct.discount_percentage ?? null,
        discount_price: relatedProduct.discount_price ?? null,
      }
    })

    console.log('[Related Products Cache] Returning mapped items (first-3):', mapped)
    return mapped
  },
  ['product-related-by-type-id-first-three'],
  { revalidate: RELATED_CACHE_REVALIDATE_SECONDS }
)

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await Promise.resolve(params)
  const localDetail = productDetails.find((p) => p.id === Number(id))
  let apiDetail: ProductDetailApi | null = null
  let related: Array<{
    id: string
    image: string | null
    slug: string
    name: string
    description: string
    price: string
    compare_at_price?: string | null
    is_discount?: boolean
    discount_percentage?: string | number | null
    discount_price?: string | null
  }> = []

  try {
    // Optimization: Start fetching product detail
    const detailPromise = getCachedProductDetail(id)

    // We still need the detail to get the productType for related products, 
    // so we await it here. However, using Promise.all if there were other 
    // independent fetches would be better.
    apiDetail = await detailPromise

    // Fetch related products based on product_type_id from detail API response
    const productTypeId = String(apiDetail?.product_type_id ?? apiDetail?.product_type?.id ?? '')
    console.log('[Related Products] Requested cache lookup:', { productTypeId })
    related = await getCachedRelatedProducts(productTypeId || undefined)
    console.log('[Related Products] Final mapped items for UI:', related)

  } catch (error) {
    console.error('Failed to fetch product detail:', error)
  }
  if (!apiDetail && !localDetail) notFound()

  const resolvedProductId = String(apiDetail?.id ?? localDetail?.id ?? id)

  const detailName = apiDetail?.name ?? localDetail?.name ?? ''
  const isDiscount = Boolean(apiDetail?.is_discount)
  const discountPercentage = apiDetail?.discount_percentage ?? null
  const discountPriceLabel = toPriceLabel(apiDetail?.discount_price)  
  const productTypeName =
    (typeof apiDetail?.product_type === 'string' ? apiDetail.product_type : apiDetail?.product_type?.name) ?? ''

  const normalizedMedia = ((apiDetail?.media ?? []) as Array<{ media_url?: string | null; type?: string }>)
    .map((media) => ({
      type: String(media.type ?? '').toLowerCase(),
      url: toAbsoluteMediaUrl(media.media_url),
    }))
    .filter((media): media is { type: string; url: string } => Boolean(media.url))

  const secondaryMediaImage = normalizedMedia.find((media) => media.type === 'secondary')?.url ?? null
  const otherMediaImages = normalizedMedia
    .filter((media) => media.type === 'other')
    .map((media) => media.url)

  // Main image must come from media, never from base_image_url.
  const detailImage = secondaryMediaImage ?? normalizedMedia[0]?.url ?? null
  const mediaImages = otherMediaImages.filter((url) => url !== detailImage)

  const detailPrice = apiDetail?.sizes?.[0]?.price ?? localDetail?.price ?? ''
  const activeSizePrice = (apiDetail?.sizes ?? []).find((size) => size.is_active !== false)?.price
  const initialDisplayPrice = toPriceLabel(activeSizePrice ?? detailPrice)
  const detailDescription =
    apiDetail?.description ??
    apiDetail?.short_description ??
    localDetail?.description ??
    ''

  const apiItems: { id: string; name: string; quantity: number }[] = (apiDetail?.items ?? []).map(
    (item: any) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
    })
  )

  const sizes = (apiDetail?.sizes ?? []).map((size: any) => ({
    id: size.id,
    size_code: size.size_code,
    label: size.label,
    price: size.price,
    compare_at_price: size.compare_at_price,
    discount_price: size.discount_price ?? null,
    discount_percentage: size.discount_percentage ?? null,
    is_discount: size.is_discount ?? apiDetail?.is_discount ?? false,
    is_active: size.is_active,
    stock_quantity: size.stock_quantity ?? null,
    fillers: (size.fillers ?? []) as string[],
    colors: size.colors
      ? {
        decorative_colors: size.colors.decorative_colors ?? [],
        net: size.colors.net ?? [],
        product_color: size.colors.product_color ?? [],
        ribbon: size.colors.ribbon ?? [],
        wrap_color: size.colors.wrap_color ?? [],
        basket_color: size.colors.basket_color ?? [],
        glitter: size.colors.glitter ?? [],
      }
      : undefined,
  }))



  const jsonLdData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: detailName,
    image: detailImage,
    description: detailDescription,
    brand: {
      '@type': 'Brand',
      name: 'Baskit',
    },
    offers: {
      '@type': 'Offer',
      url: `https://thebaskit.shop/product/${resolvedProductId}`,
      priceCurrency: 'PKR',
      price: parsePriceValue(detailPrice),
      availability: 'https://schema.org/InStock',
    },
  }

  const breadcrumbData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://thebaskit.shop',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: productTypeName || 'Products',
        item: `https://thebaskit.shop/${productTypeName === 'Flower Bouquets' ? 'bouqets' : 'gift-hampers'}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: detailName,
        item: `https://thebaskit.shop/product/${resolvedProductId}`,
      },
    ],
  }

  return (
    <>
      <JsonLd data={jsonLdData} />
      <JsonLd data={breadcrumbData} />
      <h1 className="sr-only">{detailName}</h1>
      <ProductDetailPageClient
        productId={resolvedProductId}
        detailName={detailName}
        productTypeName={productTypeName}
        detailImage={detailImage}
        initialPrice={initialDisplayPrice}
        detailDescription={detailDescription}
        mediaImages={mediaImages}
        sizes={sizes}
        hideTitleAndPrice={isDiscount}
        discountPriceLabel={discountPriceLabel || undefined}
        discountPercentage={discountPercentage}
        isDiscount={isDiscount}
        apiItems={apiItems}
        localIncludes={localDetail?.includes ?? []}
        related={related}
      />
    </>
  )
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await Promise.resolve(params)
  const localDetail = productDetails.find((product) => product.id === Number(id))

  try {
    const apiDetail = await getCachedProductDetail(id)
    const resolvedName = apiDetail?.name ?? localDetail?.name ?? 'Product'
    const resolvedDescription =
      apiDetail?.description ??
      apiDetail?.short_description ??
      localDetail?.description ??
      ''
    const resolvedSlug = String(apiDetail?.slug ?? apiDetail?.id ?? localDetail?.id ?? id)
    const resolvedImage = toAbsoluteMediaUrl(apiDetail?.base_image_url) ?? undefined

    return {
      ...generateProductMetadata({
        id: id,
        name: resolvedName,
        description: resolvedDescription,
        slug: resolvedSlug,
        image: resolvedImage || undefined,
        category: apiDetail?.product_type?.name,
        price: apiDetail?.price ?? localDetail?.price,
      }),
      alternates: {
        canonical: `https://thebaskit.shop/product/${id}`,
      },
    }
  } catch {
    if (!localDetail) return {}

    return {
      ...generateProductMetadata({
        id: id,
        name: localDetail.name,
        description: localDetail.description,
        slug: String(localDetail.id),
        image: localDetail.image,
        price: localDetail.price,
      }),
      alternates: {
        canonical: `https://thebaskit.shop/product/${id}`,
      },
    }
  }
}
