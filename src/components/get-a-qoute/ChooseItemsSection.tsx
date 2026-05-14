'use client'

import { useMemo, useRef, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/pagination'

type QuoteItem = {
  id: string
  name: string
  price?: string | number
  category: string
  image_url?: string | null
}

type SelectedItem = { id: string; qty: number }

type Props = {
  items: QuoteItem[]
  selected: SelectedItem[]
  onSelectionChange: (nextItems: SelectedItem[]) => void
  onBack?: () => void
  onContinue?: () => void
  isLoading?: boolean
  message?: string
  minItems?: number
  maxItems?: number
}

const chunkItems = <T,>(items: T[], size: number): T[][] => {
  const chunks: T[][] = []

  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }

  return chunks
}

export default function ChooseItemsSection({
  items,
  selected,
  onSelectionChange,
  isLoading = false,
  message = '',
  minItems,
  maxItems,
}: Props) {
  const [activeCategory, setActiveCategory] = useState<string>('ALL')
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})
  const [isCategoryDragging, setIsCategoryDragging] = useState(false)

  const categoryScrollRef = useRef<HTMLDivElement | null>(null)
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const scrollLeftRef = useRef(0)
  const hasMovedRef = useRef(false)

  const totalSelectedQty = selected.reduce<number>((sum, item) => sum + item.qty, 0)

  const hasMinItems = typeof minItems === 'number'
  const hasMaxItems = typeof maxItems === 'number'

  const isBelowMin = hasMinItems ? totalSelectedQty < (minItems || 0) : false
  const isAboveMax = hasMaxItems
    ? totalSelectedQty > (maxItems || Number.MAX_SAFE_INTEGER)
    : false

  const formatCategoryTitle = (category: string) => {
    return category
      .toLowerCase()
      .split(/[_\s-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(items.map((item) => item.category?.trim()).filter(Boolean))
    )

    return ['ALL', ...uniqueCategories]
  }, [items])

  const visibleItems = useMemo(() => {
    if (activeCategory === 'ALL') return items

    return items.filter((item) => item.category === activeCategory)
  }, [items, activeCategory])

  const slides = useMemo(() => {
    return chunkItems(visibleItems, 6)
  }, [visibleItems])

  const isSelected = (id: string) => {
    return selected.some((s) => s.id === id)
  }

  const getQty = (id: string) => {
    return selected.find((s) => s.id === id)?.qty ?? 1
  }

  const toggleItem = (id: string) => {
    if (isSelected(id)) {
      onSelectionChange(selected.filter((s: SelectedItem) => s.id !== id))
      return
    }

    if (hasMaxItems && totalSelectedQty >= (maxItems || Number.MAX_SAFE_INTEGER)) {
      return
    }

    onSelectionChange([...selected, { id, qty: 1 }])
  }

  const changeQty = (id: string, delta: number) => {
    const currentQty = getQty(id)

    if (delta > 0 && hasMaxItems && totalSelectedQty >= (maxItems || Number.MAX_SAFE_INTEGER)) {
      return
    }

    if (delta < 0 && currentQty <= 1) {
      return
    }

    onSelectionChange(
      selected.map((s: SelectedItem) =>
        s.id === id ? { ...s, qty: Math.max(1, s.qty + delta) } : s
      )
    )
  }

  const handleCategoryMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const slider = categoryScrollRef.current
    if (!slider) return

    isDraggingRef.current = true
    hasMovedRef.current = false
    setIsCategoryDragging(true)

    startXRef.current = e.pageX - slider.offsetLeft
    scrollLeftRef.current = slider.scrollLeft
  }

  const handleCategoryMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const slider = categoryScrollRef.current
    if (!slider || !isDraggingRef.current) return

    e.preventDefault()

    const x = e.pageX - slider.offsetLeft
    const walk = x - startXRef.current

    if (Math.abs(walk) > 5) {
      hasMovedRef.current = true
    }

    slider.scrollLeft = scrollLeftRef.current - walk
  }

  const stopCategoryDragging = () => {
    isDraggingRef.current = false
    setIsCategoryDragging(false)
  }

  const handleCategoryClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    category: string
  ) => {
    if (hasMovedRef.current) {
      e.preventDefault()
      e.stopPropagation()
      return
    }

    setActiveCategory(category)
  }

  const selectionWarning = (() => {
    if (!items.length) return ''

    if (hasMaxItems && isAboveMax) {
      return `You can select up to ${maxItems} items only.`
    }

    if (hasMinItems && totalSelectedQty > 0 && isBelowMin) {
      return `Please select at least ${minItems} items to continue.`
    }

    return ''
  })()

  return (
    <section id="choose-items" className="scroll-mt-24">
      <h2 className="text-[24px] sm:text-[28px] tobia-normal text-[#111111] mb-5 sm:mb-10">
        Pick items to include in your basket
      </h2>

      {isLoading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((skeleton) => (
            <div key={skeleton} className="animate-pulse">
              <div className="h-[124px] bg-[#DDD9CC]" />
              <div className="mt-3 h-4 bg-[#EEE9DE]" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="rounded-md border border-dashed border-[#25252533] p-4 text-sm text-[#8E8A83]">
          {message || 'No items available.'}
        </div>
      )}

      {/* {!isLoading && items.length > 0 && (hasMinItems || hasMaxItems) && (
        <div
          className={`mb-4 rounded-md border p-3 text-sm ${isBelowMin || isAboveMax
              ? 'border-red-300 bg-red-50 text-red-700'
              : 'border-[#25252533] text-[#8E8A83]'
            }`}
        >
          {hasMinItems && hasMaxItems
            ? `Select between ${minItems} and ${maxItems} items. Current: ${totalSelectedQty}`
            : hasMinItems
              ? `Select at least ${minItems} items. Current: ${totalSelectedQty}`
              : `Select up to ${maxItems} items. Current: ${totalSelectedQty}`}
        </div>
      )} */}

      {!isLoading && items.length > 0 && (
        <>
          {/* Category pills */}
          <div
            ref={categoryScrollRef}
            onMouseDown={handleCategoryMouseDown}
            onMouseMove={handleCategoryMouseMove}
            onMouseUp={stopCategoryDragging}
            onMouseLeave={stopCategoryDragging}
            className={`mb-5 flex w-full select-none items-center gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide ${
              isCategoryDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {categories.map((category) => {
              const isActive = activeCategory === category

              return (
                <button
                  key={category}
                  type="button"
                  onClick={(e) => handleCategoryClick(e, category)}
                  className={`shrink-0 rounded-full border px-4 py-3 text-[12px] leading-4 transition-colors sm:text-[13px] ${
                    isActive
                      ? 'border-[#D35565] bg-[#D3556514] text-[#111111]'
                      : 'border-transparent bg-[#F7F6EA] text-[#111111B8] hover:text-[#252525]'
                  }`}
                >
                  {formatCategoryTitle(category)}
                </button>
              )
            })}
          </div>

          {/* Swiper */}
          <Swiper
            key={activeCategory}
            modules={[Pagination]}
            slidesPerView={1}
            spaceBetween={24}
            pagination={{
              clickable: true,
            }}
            className="choose-items-swiper pb-10!"
          >
            {slides.map((slideItems, slideIndex) => (
              <SwiperSlide key={`${activeCategory}-${slideIndex}`}>
                <div className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6">
                  {slideItems.map((item) => {
                    const sel = isSelected(item.id)
                    const imageUnavailable = !item.image_url || brokenImages[item.id]

                    return (
                      <div key={item.id} className="flex min-w-0 flex-col">
                        {/* Image card */}
                        <div className="relative flex items-center justify-center ">
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            className={`absolute right-2 top-2 flex h-4 w-4 items-center justify-center border transition-colors ${
                              sel
                                ? 'border-[#252525] bg-[#252525]'
                                : 'border-[#25252599] bg-transparent'
                            }`}
                            aria-label={sel ? 'Deselect item' : 'Select item'}
                          >
                            {sel && (
                              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                <path
                                  d="M1 3.5L3.5 6L9 1"
                                  stroke="white"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </button>

                          {imageUnavailable ? (
                            <div className="flex h-full w-full items-center justify-center border border-dashed border-[#25252533] px-2 text-center text-[11px] leading-4 text-[#8E8A83]">
                              Image arriving soon
                            </div>
                          ) : (
                            <img
                              src={item.image_url ?? undefined}
                              alt={item.name}
                              className="h-full w-full object-contain"
                              onError={() =>
                                setBrokenImages((prev) => ({
                                  ...prev,
                                  [item.id]: true,
                                }))
                              }
                            />
                          )}
                        </div>

                        {/* Product info */}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <p className="truncate text-[14px] leading-6 font-light text-[#252525] sm:text-[18px]">
                            {item.name}
                          </p>

                          <div className="flex h-7 shrink-0 items-center border border-[#25252533]">
                            <button
                              type="button"
                              onClick={() => sel && changeQty(item.id, -1)}
                              className="flex h-full w-5 items-center justify-center text-[14px] text-[#25252599]"
                            >
                              −
                            </button>

                            <span className="w-5 text-center text-[16px] leading-5 text-[#252525]">
                              {sel ? getQty(item.id) : 1}
                            </span>

                            <button
                              type="button"
                              onClick={() => sel && changeQty(item.id, 1)}
                              disabled={
                                hasMaxItems &&
                                totalSelectedQty >= (maxItems || Number.MAX_SAFE_INTEGER) &&
                                sel
                              }
                              className="flex h-full w-5 items-center justify-center text-[14px] text-[#252525] disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {selectionWarning && (
            <div className="mt-4 flex items-start gap-2 border border-[#D3556533] bg-[#D355650D] px-4 py-3">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#D35565] text-[10px] leading-none text-white">
                !
              </span>

              <p className="text-[13px] leading-5 text-[#6F3D45]">
                {selectionWarning}
              </p>
            </div>
          )}

          <style jsx global>{`
            .choose-items-swiper .swiper-pagination {
              bottom: 0 !important;
            }

            .choose-items-swiper .swiper-pagination-bullet {
              width: 42px;
              height: 2px;
              border-radius: 0;
              background: #25252533;
              opacity: 1;
            }

            .choose-items-swiper .swiper-pagination-bullet-active {
              background: #252525;
            }

            .scrollbar-hide {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }

            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
          `}</style>
        </>
      )}
    </section>
  )
}