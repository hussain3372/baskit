
'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import Breadcrumb from '@/components/get-a-qoute/Breadcrumb'
import BasketTypeSection from '@/components/get-a-qoute/BasketTypeSection'
import BasketSizeSection from '@/components/get-a-qoute/BasketSizeSection'
import ChooseItemsSection from '@/components/get-a-qoute/ChooseItemsSection'
import DecorateSection from '@/components/get-a-qoute/DecorateSection'
import Button from '@/components/ui/button/Button'
import { Customization } from '@/api/customization'
import BasketWrapSection from '@/components/get-a-qoute/BasketWrapSection'
import BasketContainerSection from '@/components/get-a-qoute/BasketContainerSection'
import { prefetchCustomizationAPIs } from '@/api/core/prefetch'
import CustomizationShippingPage from './CustomizationShippingPage'
import {
  useProductTypes,
  useProductSubTypes,
  useProductStyles,
  useProductSizes,
  useProductContainers,
  useCatalogItems,
} from '@/hooks/useCustomizationData'

// ─── Step Definitions ────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Size & Shape', key: 'size-shape' },
  { id: 2, label: 'Basket Type', key: 'basket-type' },
  { id: 3, label: 'Basket Items', key: 'basket-items' },
  { id: 4, label: 'Style Preset', key: 'style-preset' },
  { id: 5, label: 'Submit', key: 'submit' },
] as const

type StepKey = typeof STEPS[number]['key']

// ─── Types ────────────────────────────────────────────────────────────────────

const EMPTY_LIST: never[] = []

type ProductTypeItem = { id: string; code: string; name: string; description?: string }
type ProductSubTypeItem = { id: string; code: string; name: string; image_url?: string; description?: string; tags?: string[] }
type ProductStyleItem = { id: string; name: string; image_url?: string }
type ProductContainerItem = { id: string; name: string; image?: string }
type ProductSizeItem = { id: string; size_code?: string; label?: string; min_items?: number; max_items?: number }

type BasketTypeOption = { id: string; label: string; image?: string; tags?: string[]; description?: string }
type BasketWrapOption = { id: string; label: string; image?: string }
type BasketContainerOption = { id: string; label: string; image?: string }
type BasketSizeOption = { id: string; label: string; image: string; sizeCode?: string; minItems?: number; maxItems?: number }
type CatalogItemLike = { id?: string; name?: string; price?: string | number; type?: string; image_url?: string | null }
type QuoteItem = { id: string; name: string; price?: string | number; category: string; image_url?: string | null }

type DecorationState = {
  basketCover: string
  ribbonStyle: string
  decorativeFiller: string
  basketColor: string
  basketCoverColor: string
  ribbonColor: string
  decorativeFillerColor: string
  basketWrapColor: string
  glitterColor: string
}

type BasketSummaryItem = { id: string; name: string; qty: number; unitPrice: number; subtotal: number }

type BasketSummaryPayload = {
  basketTypeId: string; basketContainerId: string; basketContainer: string
  basketSubTypeId: string; basketType: string; basketSizeId: string
  basketSizeCode: string; basketSize: string; basketWrapId: string; basketWrap: string
  basketCover: string; basketColor: string; basketCoverColor: string
  decorativeFiller: string; decorativeFillerColor: string; ribbonStyle: string
  ribbonColor: string; basketWrapColor: string; glitterColor: string
  selectedCatalogItems: Array<{ catalogItemId: string; quantity: number }>
  minItems?: number; maxItems?: number; totalSelectedQty: number
  items: BasketSummaryItem[]; total: number
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const extractList = <T,>(payload: unknown): T[] => {
  if (Array.isArray(payload)) return payload as T[]
  if (payload && typeof payload === 'object') {
    const obj = payload as { data?: unknown }
    if (Array.isArray(obj.data)) return obj.data as T[]
    if (obj.data && typeof obj.data === 'object') {
      const nested = obj.data as { data?: unknown }
      if (Array.isArray(nested.data)) return nested.data as T[]
    }
  }
  return []
}

const extractGroupedList = <T extends { type?: string }>(
  payload: unknown
): Array<T & { category: string }> => {
  if (!payload || typeof payload !== 'object') return []
  const grouped = (payload as { grouped?: unknown }).grouped
  if (!grouped || typeof grouped !== 'object') return []
  const result: Array<T & { category: string }> = []
  Object.entries(grouped as Record<string, unknown>).forEach(([category, items]) => {
    if (!Array.isArray(items)) return
    items.forEach((item) => {
      if (item && typeof item === 'object') result.push({ ...(item as T), category })
    })
  })
  return result
}

const sizeImageByCode: Record<string, string> = {
  S: '/images/sm1.svg', M: '/images/sm2.svg', L: '/images/sm3.svg', XL: '/images/sm4.svg',
}

const getSizeImage = (sizeCode?: string, label?: string) => {
  const normalizedCode = (sizeCode || '').toUpperCase()
  if (sizeImageByCode[normalizedCode]) return sizeImageByCode[normalizedCode]
  const normalizedLabel = (label || '').toLowerCase()
  if (normalizedLabel.includes('small')) return '/images/sm1.svg'
  if (normalizedLabel.includes('medium')) return '/images/sm2.svg'
  if (normalizedLabel.includes('large') && normalizedLabel.includes('x')) return '/images/sm4.svg'
  if (normalizedLabel.includes('large')) return '/images/sm3.svg'
  return '/images/sm3.svg'
}

// ─── Stepper Component ────────────────────────────────────────────────────────

function Stepper({ currentStep, onStepClick }: { currentStep: number; onStepClick: (step: number) => void }) {
  return (
    <div className="flex items-center justify-center w-full mb-8 max-w-full">
      {STEPS.map((step, index) => {
        const isCompleted = currentStep > step.id
        const isActive = currentStep === step.id
        const isLast = index === STEPS.length - 1

        return (
          <div key={step.id} className="flex items-center min-w-0">
            <button
              onClick={() => isCompleted && onStepClick(step.id)}
              disabled={!isCompleted}
              className="flex items-center sm:gap-3 group"
            >
              <div
                className={[
                  'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all shrink-0',
                  isActive ? 'bg-[#D35565] text-white' : '',
                  isCompleted ? 'bg-[#D35565] text-white cursor-pointer group-hover:bg-rose-500' : '',
                  !isActive && !isCompleted ? 'bg-[#11111114] text-[#11111199]' : '',
                ].join(' ')}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step.id
                )}
              </div>
              <span
                className={[
                  'hidden sm:block text-[16px] font-normal leading-5 whitespace-nowrap transition-colors',
                  isActive ? 'text-[#393A1B]' : '',
                  isCompleted ? 'text-[#393A1B]' : '',
                  !isActive && !isCompleted ? 'text-[#393A1B]' : '',
                ].join(' ')}
              >
                {step.label}
              </span>
            </button>

            {!isLast && (
              <div className="mx-2 sm:mx-3 shrink-0 w-4 sm:w-10 h-0.5 bg-[#393A1B33]">
                <div
                  className="h-full bg-gray-900 transition-all duration-300"
                  style={{ width: isCompleted ? '100%' : '0%' }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
// ─── Basket Preview Card ──────────────────────────────────────────────────────

function BasketPreviewCard({ maxItems }: { maxItems?: number }) {
  return (
    <div className="sticky top-8 flex-shrink-0 w-full max-w-[412px] bg-white  py-6 px-5 flex flex-col items-center justify-center min-h-[568px]">
      {/* Inner dashed box */}
      <img src="/images/basket-preview.png" alt="" className='w-[198px] h-[200px]' />

      {/* Text */}
      <div className="text-center w-full mt-8">
        <p className="text-[18px] leading-5 tobia-medium  text-[#252525] mb-2">
          Your basket preview will appear here!
        </p>
        {typeof maxItems === 'number' && (
          <p className="text-[14px] font-light text-[#252525] max-w-[308px] mx-auto leading-5">
            You can select up to {maxItems} items for the selected basket size.
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function QuotePage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  // Current stepper step (1–5)
  const [currentStep, setCurrentStep] = useState(1)

  // Selections
  const [basketContainer, setBasketContainer] = useState('')
  const [basketType, setBasketType] = useState('')
  const [basketSize, setBasketSize] = useState('')
  const [basketWrap, setBasketWrap] = useState('')
  const [selectedItems, setSelectedItems] = useState<{ id: string; qty: number }[]>([])

  // Options
  const [basketTypeOptions, setBasketTypeOptions] = useState<BasketTypeOption[]>([])
  const [basketWrapOptions, setBasketWrapOptions] = useState<BasketWrapOption[]>([])
  const [basketSizeOptions, setBasketSizeOptions] = useState<BasketSizeOption[]>([])
  const [basketContainerOptions, setBasketContainerOptions] = useState<BasketContainerOption[]>([])
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([])

  // Messages
  const [typeMessage, setTypeMessage] = useState('')
  const [wrapMessage, setWrapMessage] = useState('')
  const [sizeMessage, setSizeMessage] = useState('')
  const [containerMessage, setContainerMessage] = useState('')
  const [itemMessage, setItemMessage] = useState('Select a basket type to load items.')

  // Decoration
  const [decoration, setDecoration] = useState<DecorationState>({
    basketCover: 'net', ribbonStyle: 'jute-twine', decorativeFiller: 'shredded-paper',
    basketColor: 'brown', basketCoverColor: 'pink', basketWrapColor: 'pink',
    ribbonColor: 'white', decorativeFillerColor: 'yellow', glitterColor: '',
  })

  // ── Data fetching ──────────────────────────────────────────────────────────

  useEffect(() => { prefetchCustomizationAPIs(queryClient) }, [queryClient])

  const { data: allProductTypesData, isLoading: isLoadingProductTypes } = useProductTypes()
  const allProductTypes = Array.isArray(allProductTypesData) ? allProductTypesData : EMPTY_LIST
  const basketTypeSystem = allProductTypes.find((t) => t.code === 'BASKET')
  const baseProductTypeId = basketTypeSystem?.id || ''

  const { data: subTypesDataRaw, isLoading: isLoadingSubTypes } = useProductSubTypes(baseProductTypeId)
  const { data: stylesDataRaw, isLoading: isLoadingStyles } = useProductStyles(baseProductTypeId)
  const { data: sizesDataRaw, isLoading: isLoadingSizes } = useProductSizes(baseProductTypeId)
  const { data: containersDataRaw, isLoading: isLoadingContainers } = useProductContainers(baseProductTypeId)
  const { data: catalogItemsData, isLoading: isLoadingCatalogItems } = useCatalogItems(basketType || null)

  const subTypesData = Array.isArray(subTypesDataRaw) ? subTypesDataRaw : EMPTY_LIST
  const stylesData = Array.isArray(stylesDataRaw) ? stylesDataRaw : EMPTY_LIST
  const sizesData = Array.isArray(sizesDataRaw) ? sizesDataRaw : EMPTY_LIST
  const containersData = Array.isArray(containersDataRaw) ? containersDataRaw : EMPTY_LIST

  const isLoadingTypesAndStyles =
    isLoadingProductTypes || isLoadingSubTypes || isLoadingStyles ||
    isLoadingSizes || isLoadingContainers

  // ── Transform API data → options ───────────────────────────────────────────

  useEffect(() => {
    const mapped = subTypesData
      .map((i) => ({ id: i.id, label: i.name, image: i.image_url, tags: i.tags, description: i.description }))
      .filter((i) => i.id && i.label)
    setBasketTypeOptions(mapped)
    setTypeMessage(mapped.length === 0 ? 'No basket types found.' : '')
  }, [subTypesData])

  useEffect(() => {
    const mapped = stylesData
      .map((i) => ({ id: i.id, label: i.name, image: i.image_url }))
      .filter((i) => i.id && i.label)
    setBasketWrapOptions(mapped)
    setWrapMessage(mapped.length === 0 ? 'No basket wraps found.' : '')
  }, [stylesData])

  useEffect(() => {
    const mapped = sizesData
      .map((i) => ({
        id: i.id,
        label: i.label || i.size_code || '',
        image: getSizeImage(i.size_code, i.label),
        sizeCode: i.size_code,
        minItems: i.min_items,
        maxItems: i.max_items,
      }))
      .filter((i) => i.id && i.label)
    setBasketSizeOptions(mapped)
    setSizeMessage(mapped.length === 0 ? 'No basket sizes found.' : '')
  }, [sizesData])

  useEffect(() => {
    const mapped = containersData
      .map((i) => ({ id: i.id, label: i.name, image: i.image }))
      .filter((i) => i.id && i.label)
    setBasketContainerOptions(mapped)
    setContainerMessage(mapped.length === 0 ? 'No basket containers found.' : '')
  }, [containersData])

  useEffect(() => {
    if (!catalogItemsData) {
      setQuoteItems([])
      setSelectedItems([])
      setItemMessage('Select a basket type to load items.')
      return
    }
    const groupedItems = extractGroupedList<CatalogItemLike>(catalogItemsData)
    const mappedItems =
      groupedItems.length > 0
        ? groupedItems
          .map((i) => ({ id: i.id || '', name: i.name || '', price: i.price, category: i.category || i.type || 'OTHERS', image_url: i.image_url ?? null }))
          .filter((i) => i.id && i.name)
        : extractList<CatalogItemLike>(catalogItemsData)
          .map((i) => ({ id: i.id || '', name: i.name || '', price: i.price, category: i.type || 'OTHERS', image_url: i.image_url ?? null }))
          .filter((i) => i.id && i.name)

    setQuoteItems(mappedItems)
    setSelectedItems((prev) => prev.filter((s) => mappedItems.some((i) => i.id === s.id)))
    if (mappedItems.length === 0 && basketType) setItemMessage('No items found for the selected basket type.')
  }, [catalogItemsData, basketType])

  // ── Derived values ─────────────────────────────────────────────────────────

  const selectedSizeOption = basketSizeOptions.find((s) => s.id === basketSize)
  const selectedContainerOption = basketContainerOptions.find((c) => c.id === basketContainer)
  const selectedTypeOption = basketTypeOptions.find((t) => t.id === basketType)
  const selectedWrapOption = basketWrapOptions.find((w) => w.id === basketWrap)
  const totalSelectedQty = selectedItems.reduce((sum, i) => sum + i.qty, 0)
  const hasMinItems = typeof selectedSizeOption?.minItems === 'number'
  const hasMaxItems = typeof selectedSizeOption?.maxItems === 'number'
  const isWithinMin = hasMinItems ? totalSelectedQty >= (selectedSizeOption?.minItems || 0) : true
  const isWithinMax = hasMaxItems ? totalSelectedQty <= (selectedSizeOption?.maxItems || Number.MAX_SAFE_INTEGER) : true
  const isItemsValid = isWithinMin && isWithinMax

  // ── Per-step can-advance logic ─────────────────────────────────────────────

  const canAdvanceFromStep = (step: number): boolean => {
    if (step === 1) return Boolean(basketContainer) && Boolean(basketSize)
    if (step === 2) return Boolean(basketType)
    if (step === 3) return selectedItems.length > 0 && isItemsValid
    if (step === 4) return true // decoration always optional
    return false
  }

  const handleNext = () => {
    if (currentStep < STEPS.length) setCurrentStep((s) => s + 1)
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1)
  }

  // ── Item selection with limits ────────────────────────────────────────────

  const handleSelectionChangeWithLimits = (nextItems: { id: string; qty: number }[]) => {
    if (!hasMaxItems) { setSelectedItems(nextItems); return }
    const maxAllowed = selectedSizeOption?.maxItems || Number.MAX_SAFE_INTEGER
    const nextTotal = nextItems.reduce((sum, i) => sum + i.qty, 0)
    if (nextTotal > maxAllowed) return
    setSelectedItems(nextItems)
  }

  // ── Submit / continue ──────────────────────────────────────────────────────

  const parsePrice = (value: string | number | undefined): number => {
    if (typeof value === 'number') return value
    if (typeof value === 'string') {
      const parsed = Number(value.replace(/[^0-9.]/g, ''))
      return Number.isFinite(parsed) ? parsed : 0
    }
    return 0
  }

  const basketSummary = useMemo<BasketSummaryPayload | null>(() => {
    if (!selectedContainerOption || !selectedTypeOption || !selectedSizeOption) {
      return null
    }

    const itemRows = selectedItems
      .map((sel) => {
        const item = quoteItems.find((i) => i.id === sel.id)
        if (!item) return null
        const unitPrice = parsePrice(item.price)
        return { id: item.id, name: item.name, qty: sel.qty, unitPrice, subtotal: unitPrice * sel.qty }
      })
      .filter((i): i is BasketSummaryItem => i !== null)

    return {
      basketTypeId: baseProductTypeId,
      basketContainerId: selectedContainerOption.id,
      basketContainer: selectedContainerOption.label,
      basketSubTypeId: selectedTypeOption.id,
      basketType: selectedTypeOption.label,
      basketSizeId: selectedSizeOption.id,
      basketSizeCode: selectedSizeOption.sizeCode || '',
      basketSize: selectedSizeOption.label || '',
      basketWrapId: selectedWrapOption?.id || '',
      basketWrap: selectedWrapOption?.label || '',
      basketCover: decoration.basketCover,
      basketColor: decoration.basketColor,
      basketCoverColor: decoration.basketCoverColor,
      decorativeFiller: decoration.decorativeFiller,
      decorativeFillerColor: decoration.decorativeFillerColor,
      ribbonStyle: decoration.ribbonStyle,
      ribbonColor: decoration.ribbonColor,
      basketWrapColor: decoration.basketWrapColor,
      glitterColor: decoration.glitterColor,
      selectedCatalogItems: itemRows.map((i) => ({ catalogItemId: i.id, quantity: i.qty })),
      minItems: selectedSizeOption.minItems,
      maxItems: selectedSizeOption.maxItems,
      totalSelectedQty,
      items: itemRows,
      total: itemRows.reduce((sum, i) => sum + i.subtotal, 0),
    }
  }, [
    baseProductTypeId,
    decoration.basketColor,
    decoration.basketCover,
    decoration.basketCoverColor,
    decoration.basketWrapColor,
    decoration.decorativeFiller,
    decoration.decorativeFillerColor,
    decoration.glitterColor,
    decoration.ribbonColor,
    decoration.ribbonStyle,
    parsePrice,
    quoteItems,
    selectedContainerOption,
    selectedItems,
    selectedSizeOption,
    selectedTypeOption,
    selectedWrapOption,
    totalSelectedQty,
  ])

  useEffect(() => {
    if (currentStep !== 5 || typeof window === 'undefined' || !basketSummary) return
    sessionStorage.setItem('basketSummary', JSON.stringify(basketSummary))
  }, [basketSummary, currentStep])

  const handleDecorChange = (key: keyof DecorationState, value: string) => {
    setDecoration((prev) => ({
      ...prev,
      [key]: prev[key] === value && key === 'glitterColor' ? '' : value,
    }))
  }

  // ── Items limit message ────────────────────────────────────────────────────

  let itemsLimitMessage = ''
  if (selectedItems.length > 0 && hasMinItems && !isWithinMin) {
    itemsLimitMessage = `Please select at least ${selectedSizeOption?.minItems} items for this basket size.`
  } else if (selectedItems.length > 0 && hasMaxItems && !isWithinMax) {
    itemsLimitMessage = `Please reduce items to ${selectedSizeOption?.maxItems} or fewer for this basket size.`
  }

  // ── Step content map ───────────────────────────────────────────────────────

  const stepTitles: Record<number, string> = {
    1: 'Choose Your Basket',
    2: 'Choose Basket Type',
    3: 'Choose Basket Items',
    4: 'Choose Style Preset',
    5: 'Get Your Quote',
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-10">
            {/* Container sub-section */}
            <div>
              <BasketContainerSection
                selected={basketContainer}
                onSelect={setBasketContainer}
                onContinue={() => { }}
                options={basketContainerOptions}
                isLoading={isLoadingTypesAndStyles}
                message={containerMessage}
              />
            </div>

            {/* Size sub-section */}
            <div>
              <BasketSizeSection
                selected={basketSize}
                onSelect={setBasketSize}
                onBack={() => { }}
                onContinue={() => { }}
                options={basketSizeOptions}
                isLoading={isLoadingTypesAndStyles}
                message={sizeMessage}
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-10">
            <div>
              <BasketTypeSection
                selected={basketType}
                onSelect={setBasketType}
                onContinue={() => { }}
                options={basketTypeOptions}
                isLoading={isLoadingTypesAndStyles}
                message={typeMessage}
              />
            </div>

            {/* <div>
              <BasketWrapSection
                selected={basketWrap}
                onSelect={setBasketWrap}
                onBack={() => { }}
                onContinue={() => { }}
                options={basketWrapOptions}
                isLoading={isLoadingTypesAndStyles}
                message={wrapMessage}
              />
            </div> */}
          </div>
        )

      // case 3:
      //   return (
      //     <ChooseItemsSection
      //       items={quoteItems}
      //       selected={selectedItems}
      //       onSelectionChange={handleSelectionChangeWithLimits}
      //       isLoading={isLoadingCatalogItems}
      //       message={itemMessage}
      //       minItems={selectedSizeOption?.minItems}
      //       maxItems={selectedSizeOption?.maxItems}
      //     />
      //   )

      // case 4:
      //   return (
      //     // <DecorateSection
      //     //   decoration={decoration}
      //     //   onDecorChange={handleDecorChange}
      //     // />

      //     <BasketWrapSection
      //       selected={basketWrap}
      //       onSelect={setBasketWrap}
      //       options={basketWrapOptions}
      //       isLoading={isLoadingTypesAndStyles}
      //       message={wrapMessage}
      //     />
      //   )
      case 3:
        return (
          <div className="flex flex-col xl:flex-row gap-10 items-start">
            <div className="min-w-0 w-full xl:max-w-[732px]">
              <ChooseItemsSection
                items={quoteItems}
                selected={selectedItems}
                onSelectionChange={handleSelectionChangeWithLimits}
                isLoading={isLoadingCatalogItems}
                message={itemMessage}
                minItems={selectedSizeOption?.minItems}
                maxItems={selectedSizeOption?.maxItems}
              />
            </div>
            <BasketPreviewCard maxItems={selectedSizeOption?.maxItems} />
          </div>
        )

      case 4:
        return (
          <div className="flex flex-col xl:flex-row gap-10 items-start">
            <div className="min-w-0 w-full xl:max-w-[732px]">
              <BasketWrapSection
                selected={basketWrap}
                onSelect={setBasketWrap}
                options={basketWrapOptions}
                isLoading={isLoadingTypesAndStyles}
                message={wrapMessage}
              />
            </div>
            <BasketPreviewCard maxItems={selectedSizeOption?.maxItems} />
          </div>
        )
      case 5:
        return (
          <CustomizationShippingPage
            summary={basketSummary ? {
              basketTypeId: basketSummary.basketTypeId,
              basketContainerId: basketSummary.basketContainerId,
              basketContainer: basketSummary.basketContainer,
              basketSubTypeId: basketSummary.basketSubTypeId,
              basketType: basketSummary.basketType,
              basketSizeId: basketSummary.basketSizeId,
              basketSizeCode: basketSummary.basketSizeCode,
              basketSize: basketSummary.basketSize,
              basketWrapId: basketSummary.basketWrapId,
              basketWrap: basketSummary.basketWrap,
              items: basketSummary.items.map((item) => ({
                id: item.id,
                name: item.name,
                qty: item.qty,
                subtotal: item.subtotal,
              })),
              totalSelectedQty: basketSummary.totalSelectedQty,
            } : null}
            onBack={handleBack}
          />
        )

      default:
        return null
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-[1114px] mx-auto px-4 sm:px-5 md:px-10 py-8 overflow-hidden">
      {/* Breadcrumb */}
      {/* <Breadcrumb /> */}



      {/* Stepper */}
      <div className="mt-6">
        <Stepper currentStep={currentStep} onStepClick={setCurrentStep} />
      </div>

      {/* Page heading */}
      <div className="text-center mt-8 mb-2">
        <h1 className="text-[28px] sm:text-[40px] leading-11 tobia-medium text-[#111111]">{stepTitles[currentStep]}</h1>
        <p className="text-[18px] sm:text-[20px] leading-6 text-[#393A1B] mt-1 sm:mt-2">Step {String(currentStep).padStart(2, '0')} of {String(STEPS.length).padStart(2, '0')}</p>
      </div>

      {/* Step content */}
      {/* <div className="mt-6 min-h-[300px]"> */}
      <div className={currentStep === 5 ? '-mx-4 sm:-mx-5 md:-mx-10 mt-2 sm:mt-6' : 'mt-6 min-h-[300px]'}>

        {renderStepContent()}
      </div>

      {/* Items limit warning */}
      {/* {itemsLimitMessage && currentStep === 3 && (
        <p className="mt-4 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {itemsLimitMessage}
        </p>
      )} */}

      {/* Navigation buttons */}
      {currentStep < STEPS.length && (
        <div className="flex items-center justify-center gap-3 mt-8 pt-6 border-t border-gray-100">
          {currentStep === 1 ? (
            <Button variant="outline" onClick={() => router.back()} className='w-[150px]'>Cancel</Button>
          ) : (
            <Button variant="outline" onClick={handleBack} className='w-[150px]'>Back</Button>
          )}

          <Button
            variant="primary"
            onClick={handleNext}
            disabled={!canAdvanceFromStep(currentStep)}
            className='w-[150px]'
          >
            Continue
          </Button>
        </div>
      )}
    </div>
  )
}