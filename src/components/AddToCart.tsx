'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Button from '@/components/ui/button/Button'
import { addItemToCart, openCartDrawer } from '@/utils/cart'
import { useRouter } from 'next/navigation'

interface SizeColors {
  decorative_colors?: string[]
  net?: string[]
  product_color?: string[]
  ribbon?: string[]
  wrap_color?: string[]
  basket_color?: string[]
  glitter?: string[]
}

interface ProductSize {
  id: string
  size_code: string
  label: string
  price: string
  compare_at_price?: string
  discount_price?: string
  discount_percentage?: string | number | null
  is_discount?: boolean
  is_active?: boolean
  fillers?: string[]
  colors?: SizeColors
}

interface AddToCartProps {
  productId?: string
  productName: string
  productTypeName?: string
  productImage?: string | null
  productPrice?: string
  sizes?: ProductSize[]
  defaultDiscountPriceLabel?: string
  defaultDiscountPercentage?: string | number | null
  defaultIsDiscount?: boolean
  onPriceChange?: (
    priceLabel: string,
    discountPriceLabel?: string,
    discountPercentage?: string | number | null,
    isDiscount?: boolean
  ) => void
}

const formatPrice = (price: string | number) => {
  return `PKR ${Number(price).toLocaleString()}`
}

const getInitialSizeCode = (sizes: ProductSize[]) => {
  return sizes[0]?.size_code ?? ''
}

const getFirstColor = (colors?: string[]) => {
  return colors?.[0] ?? ''
}

function hexToRgba(hex: string, alpha: number): string {
  const full = hex.replace(/^#([a-f\d])([a-f\d])([a-f\d])$/i, '#$1$1$2$2$3$3')
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(full)

  if (!result) return `rgba(0,0,0,${alpha})`

  return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(
    result[3],
    16
  )}, ${alpha})`
}

function ColorSwatch({
  color,
  selected,
  onClick,
}: {
  color: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      title={color}
      className="rounded-full transition-all p-[3px]"
      style={{
        backgroundColor: selected ? hexToRgba(color, 0.16) : 'transparent',
        border: selected ? `1.5px solid ${color}` : '1.5px solid transparent',
      }}
      aria-label={`Color ${color}`}
    >
      <div className="w-8 h-8 rounded-full" style={{ backgroundColor: color }} />
    </button>
  )
}

export default function AddToCart({
  productId,
  productName,
  productTypeName,
  productImage,
  productPrice,
  sizes = [],
  defaultDiscountPriceLabel,
  defaultDiscountPercentage,
  defaultIsDiscount = false,
  onPriceChange,
}: AddToCartProps) {
  const [qty, setQty] = useState(1)

  const resolvedProductId = productId ?? ''
  const normalizedProductType = productTypeName?.toLowerCase() ?? ''
  const isBouquet = normalizedProductType.includes('bouquet')
  const isBasket = normalizedProductType.includes('basket')
  const showFillers = !isBouquet

  const [selectedSizeCode, setSelectedSizeCode] = useState<string>(getInitialSizeCode(sizes))
  const [selectedFiller, setSelectedFiller] = useState<string>('')
  const [selectedBasketColor, setSelectedBasketColor] = useState<string>('')
  const [selectedNetColor, setSelectedNetColor] = useState<string>('')
  const [selectedRibbonColor, setSelectedRibbonColor] = useState<string>('')
  const [selectedWrapColor, setSelectedWrapColor] = useState<string>('')
  const [selectedGlitterColor, setSelectedGlitterColor] = useState<string>('')

  const router = useRouter()

  useEffect(() => {
    if (sizes.length === 0) return

    const initialSizeCode = getInitialSizeCode(sizes)
    const initialSize = sizes.find((size) => size.size_code === initialSizeCode)

    setSelectedSizeCode((current) => current || initialSizeCode)
    setSelectedFiller('')
    setSelectedBasketColor(
      getFirstColor(initialSize?.colors?.basket_color ?? initialSize?.colors?.product_color)
    )
    setSelectedNetColor(getFirstColor(initialSize?.colors?.net))
    setSelectedRibbonColor(getFirstColor(initialSize?.colors?.ribbon))
    setSelectedWrapColor(getFirstColor(initialSize?.colors?.wrap_color))
    setSelectedGlitterColor(getFirstColor(initialSize?.colors?.glitter))
  }, [isBouquet, sizes])

  const selectedSize = useMemo(
    () => sizes.find((s) => s.size_code === selectedSizeCode),
    [sizes, selectedSizeCode]
  )

  const resolvedSelectedSize = selectedSize ?? sizes[0]

  const fillers = resolvedSelectedSize?.fillers ?? []
  const colors = resolvedSelectedSize?.colors

  const basketColors = colors?.basket_color ?? colors?.product_color ?? []
  const netColors = colors?.net ?? []
  const ribbonColors = colors?.ribbon ?? []
  const wrapColors = colors?.wrap_color ?? []
  const glitterColors = colors?.glitter ?? []

  const buildCustomization = () => {
    if (isBouquet) {
      return {
        productId: resolvedProductId,
        productSizeId: resolvedSelectedSize?.id || undefined,
        sizeCode: resolvedSelectedSize?.size_code || undefined,
        sizeLabel: resolvedSelectedSize?.label || undefined,
        wrapColor: selectedWrapColor || undefined,
        ribbonColor: selectedRibbonColor || undefined,
        glitterColor: selectedGlitterColor || undefined,
      }
    }

    return {
      productId: resolvedProductId,
      productSizeId: resolvedSelectedSize?.id || undefined,
      sizeCode: resolvedSelectedSize?.size_code || undefined,
      sizeLabel: resolvedSelectedSize?.label || undefined,
      filler: selectedFiller || undefined,
      basketColor: selectedBasketColor || undefined,
      netColor: selectedNetColor || undefined,
      ribbonColor: selectedRibbonColor || undefined,
    }
  }

  const buildLineId = () => {
    const customization = buildCustomization()

    const customizationValues = [
      customization.sizeCode,
      'filler' in customization ? customization.filler : undefined,
      'basketColor' in customization ? customization.basketColor : undefined,
      'netColor' in customization ? customization.netColor : undefined,
      'wrapColor' in customization ? customization.wrapColor : undefined,
      customization.ribbonColor,
      'glitterColor' in customization ? customization.glitterColor : undefined,
    ].filter(Boolean)

    return customizationValues.length > 0
      ? `${resolvedProductId}__${customizationValues
          .map((value) => String(value).toLowerCase().trim().replace(/\s+/g, '-'))
          .join('__')}`
      : resolvedProductId
  }

  const displayPrice = resolvedSelectedSize?.price
    ? formatPrice(resolvedSelectedSize.price)
    : productPrice ?? ''

  const discountPriceLabel = resolvedSelectedSize?.discount_price
    ? formatPrice(resolvedSelectedSize.discount_price)
    : defaultDiscountPriceLabel
  const discountPercentage = resolvedSelectedSize?.discount_percentage ?? defaultDiscountPercentage
  const isDiscount = defaultIsDiscount || Boolean(resolvedSelectedSize?.is_discount)

  useEffect(() => {
    if (!onPriceChange || !displayPrice) return
    onPriceChange(displayPrice, discountPriceLabel, discountPercentage, isDiscount)
  }, [displayPrice, discountPercentage, discountPriceLabel, isDiscount, onPriceChange])

  const handleAddToCart = () => {
    if (!productId || !displayPrice) return

    const customization = buildCustomization()
    const lineId = buildLineId()

    addItemToCart({
      id: lineId,
      name: productName,
      imageUrl: productImage,
      // priceLabel: displayPrice,
       priceLabel: isDiscount && discountPriceLabel ? discountPriceLabel : displayPrice,
      quantity: qty,
      customization,
    })

    openCartDrawer()
  }

  const handleBuyNow = () => {
    if (!productId || !displayPrice) return

    const customization = buildCustomization()
    const lineId = buildLineId()

    addItemToCart({
      id: lineId,
      name: productName,
      imageUrl: productImage,
      // priceLabel: displayPrice,
      priceLabel: isDiscount && discountPriceLabel ? discountPriceLabel : displayPrice,
      quantity: qty,
      customization,
    })

    router.push('/shipping')
  }

  return (
    <div className="flex flex-col gap-7 pb-0">
      {/* Decorative Fillers */}
      {!isBouquet && showFillers && fillers.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[20px] font-normal leading-6 text-[#252525] tracking-wide">
            Decorative fillers
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {fillers.map((filler) => (
              <button
                key={filler}
                onClick={() => setSelectedFiller(filler)}
                className={`p-3 text-[16px] tobia-normal leading-5 border transition-all ${
                  selectedFiller === filler
                    ? 'border-[#D3556533] text-[#252525] bg-[#D3556514]'
                    : 'border-[#25252533] text-[#252525] bg-transparent hover:border-[#25252566]'
                }`}
              >
                {filler}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bouquet Color: Wrap */}
      {!isBasket && wrapColors.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[20px] font-normal leading-6 text-[#252525] tracking-wide">
            Bouquet theme color
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {wrapColors.map((color) => (
              <ColorSwatch
                key={color}
                color={color}
                selected={selectedWrapColor === color}
                onClick={() => setSelectedWrapColor(color)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Basket color */}
      {!isBouquet && basketColors.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[20px] font-normal leading-6 text-[#252525] tracking-wide">
            Basket theme color
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {basketColors.map((color) => (
              <ColorSwatch
                key={color}
                color={color}
                selected={selectedBasketColor === color}
                onClick={() => setSelectedBasketColor(color)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Bouquet wrap from `net` when `wrap_color` is not provided (avoid duplicate label) */}
      {/* {netColors.length > 0 && wrapColors.length === 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[20px] font-normal leading-6 text-[#252525] tracking-wide">
           Net color
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {netColors.map((color) => (
              <ColorSwatch
                key={color}
                color={color}
                selected={selectedNetColor === color}
                onClick={() => setSelectedNetColor(color)}
              />
            ))}
          </div>
        </div>
      )} */}

      {/* Ribbon Color */}
      {!isBouquet && ribbonColors.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[20px] font-normal text-[#252525] leading-6 tracking-wide">
            Ribbon color
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {ribbonColors.map((color) => (
              <ColorSwatch
                key={color}
                color={color}
                selected={selectedRibbonColor === color}
                onClick={() => setSelectedRibbonColor(color)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Bouquet Glitter Color */}
      {/* {glitterColors.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[20px] font-normal text-[#252525] tracking-wide uppercase">
            Glitter color (Optional)
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {glitterColors.map((color) => (
              <ColorSwatch
                key={color}
                color={color}
                selected={selectedGlitterColor === color}
                onClick={() => setSelectedGlitterColor(color)}
              />
            ))}
          </div>
        </div>
      )} */}

      {/* Action Buttons */}
      <div className="fixed inset-x-0 bottom-20 md:bottom-0 z-50 border-t border-[#25252514] bg-[#FAFAF5] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-8px_24px_rgba(0,0,0,0.06)] lg:static lg:z-auto lg:border-none lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0 lg:shadow-none">
        <div className="mx-auto flex w-full max-w-[520px] flex-col gap-3 lg:max-w-none">
          <div className="flex items-stretch gap-3">
            {/* Quantity */}
            <div className="flex h-12 shrink-0 items-center border border-[#25252533] bg-transparent">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-full w-9 flex items-center justify-center text-[#25252599] hover:bg-[#f5f5f5] transition-colors text-xl"
                aria-label="Decrease quantity"
              >
                −
              </button>

              <span className="w-8 text-center text-[20px] leading-6 tobia-normal text-[#252525]">
                {qty}
              </span>

              <button
                onClick={() => setQty((q) => q + 1)}
                className="h-full w-9 flex items-center justify-center text-[#25252599] hover:bg-[#f5f5f5] transition-colors text-xl"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Add to Baskit - Desktop */}
            <Button
              variant="primary"
              className="hidden lg:flex flex-1 h-12 items-center justify-center font-normal text-[18px] leading-6"
              onClick={handleAddToCart}
            >
              Add to Baskit
            </Button>
          </div>

          {/* Buy Now - Desktop */}
          <Button
            onClick={handleBuyNow}
            variant="outline"
            className="hidden lg:flex w-full h-12 items-center justify-center text-[18px] leading-6"
          >
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  )
} 