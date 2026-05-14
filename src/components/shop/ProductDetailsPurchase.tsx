'use client'

import { useState } from 'react'
import AddToCart from '@/components/AddToCart'

type ApiItem = {
  id: string
  name: string
  quantity: number
}

type ProductSize = {
  id: string
  size_code: string
  label: string
  price: string
  compare_at_price?: string
  discount_price?: string
  discount_percentage?: string | number | null
  is_discount?: boolean
  is_active?: boolean
  stock_quantity?: number | null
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
}

type ProductDetailsPurchaseProps = {
  productId: string
  detailName: string
  productTypeName: string
  detailImage: string | null
  detailPrice: string
  detailDescription: string
  sizes: ProductSize[]
  apiItems: ApiItem[]
  localIncludes: string[]
  hideTitleAndPrice?: boolean
  discountPriceLabel?: string
  discountPercentage?: string | number | null
  isDiscount?: boolean
  onPriceChange?: (
    priceLabel: string,
    discountPriceLabel?: string,
    discountPercentage?: string | number | null,
    isDiscount?: boolean
  ) => void
}

export default function ProductDetailsPurchase({
  productId,
  detailName,
  productTypeName,
  detailImage,
  detailPrice,
  detailDescription,
  sizes,
  apiItems,
  localIncludes,
  hideTitleAndPrice,
  discountPriceLabel,
  discountPercentage: initialDiscountPercentage,
  isDiscount: initialIsDiscount = false,
  onPriceChange,
}: ProductDetailsPurchaseProps) {
  const [displayPrice, setDisplayPrice] = useState(detailPrice)
  const [discountPrice, setDiscountPrice] = useState<string | undefined>(discountPriceLabel)
  const [discountPercentage, setDiscountPercentage] = useState<string | number | null | undefined>(initialDiscountPercentage)
  const [isDiscount, setIsDiscount] = useState(Boolean(initialIsDiscount))

  const handlePriceChange = (
    priceLabel: string,
    discountPriceLabel?: string,
    discountPercentageLabel?: string | number | null,
    discountFlag?: boolean
  ) => {
    setDisplayPrice(priceLabel)
    setDiscountPrice(discountPriceLabel)
    setDiscountPercentage(discountPercentageLabel)
    setIsDiscount(Boolean(discountFlag))
    onPriceChange?.(priceLabel, discountPriceLabel, discountPercentageLabel, discountFlag)
  }

  return (
    <div className="w-full lg:w-1/2 flex flex-col gap-7">
      <div className="space-y-3">
        <h2 className="text-[28px] sm:text-[36px] lg:text-[44px] font-medium text-[#252525] leading-6 sm:leading-12 lg:leading-[52px] tobia-medium">
          {detailName}
        </h2>

        <div className="flex items-center gap-3">
          {!isDiscount && (
            <p className="text-[15px] sm:text-[24px] tobia-medium leading-8 text-brand-contrast">
              {displayPrice}
            </p>
          )}
          {isDiscount && (
            <p className="text-[15px] sm:text-[24px] tobia-medium leading-8 text-brand-contrast">
              {discountPrice}
            </p>
          )}
          {isDiscount && (
            <div className="flex items-center gap-3">
              {discountPrice && (
                <p className="text-[14px] sm:text-[20px] tobia-medium leading-8 text-[#25252566] line-through decoration-[#D35565]">
                  {displayPrice}
                </p>
              )}
              {discountPercentage !== undefined && discountPercentage !== null && `${discountPercentage}` !== '0' && (
                <span className="bg-[#D35565] text-white text-[12px] px-2 py-0.5 rounded-full">
                  {/* {discountPercentage}% */}
                   {Number(discountPercentage).toFixed(0)}%
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {apiItems.length > 0 ? (
        <div className="space-y-2">
          <p className="text-[16px] leading-6 text-[#252525CC] font-light">This {detailName} includes:</p>
          <ul className="space-y-px pl-7">
            {apiItems.map((item) => (
              <li key={item.id} className="text-[16px] leading-6 text-[#252525CC] font-light list-disc">
                {item.name}
                {item.quantity > 1 && (
                  <span className="text-[16px] text-[#25252566] ml-1">(x{item.quantity})</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : localIncludes.length > 0 ? (
        <div className="space-y-4">
          <p className="text-[16px] leading-7 text-[#252525CC] font-light">This hamper includes:</p>
          <ul className="space-y-1 pl-7">
            {localIncludes.map((item, i) => (
              <li key={`${item}-${i}`} className="text-[16px] leading-6 text-[#252525CC] font-light list-disc">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <AddToCart
        productId={productId}
        productName={detailName}
        productImage={detailImage}
        productPrice={detailPrice}
        sizes={sizes}
        productTypeName={productTypeName}
        defaultDiscountPriceLabel={discountPriceLabel}
        defaultDiscountPercentage={initialDiscountPercentage}
        defaultIsDiscount={Boolean(initialIsDiscount)}
        onPriceChange={handlePriceChange}
      />
    </div>
  )
}
