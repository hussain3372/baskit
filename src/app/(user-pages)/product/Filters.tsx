'use client'

import React, { useState, useCallback, useEffect, useMemo } from 'react'
import Image from 'next/image'
import { Star } from 'lucide-react'
import type {
  ApiFilterSizeOption,
  ApiFilterCategoryOption,
  ApiProductFilterCategory,
  UserProductsQueryParams,
} from '@/api/userProducts/types'

interface CheckboxProps {
  id: string
  label: string
  checked: boolean
  onChange: (id: string) => void
}

interface PriceRange {
  min: number
  max: number
}

interface FiltersProps {
  categories?: ApiFilterCategoryOption[]
  productTypes?: ApiProductFilterCategory[]
  subtypes?: { id: string; name: string }[]
  subtypeLabel?: string
  sizes?: ApiFilterSizeOption[]
  onFiltersChange?: (filters: UserProductsQueryParams) => void
  isOpen?: boolean
  onclose?: () => void
  initialSelectedCategoryId?: string
}

const Checkbox: React.FC<CheckboxProps> = ({ id, label, checked, onChange }) => (
  <label
    htmlFor={id}
    className="flex items-center gap-2.5 cursor-pointer group select-none"
  >
    <div className="relative shrink-0">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={() => onChange(id)}
        className="sr-only"
      />
      <div
        className={`
          w-[18px] h-[18px] rounded-[3px] border flex items-center justify-center
          transition-all duration-150
          ${checked
            ? 'border-[#D35565] bg-[#D35565]'
            : 'border-[#252525] group-hover:border-[#393A1B80]'
          }
        `}
      >
        {checked && (
          <Image src="/images/icons/checked.svg" alt="tick" width={7} height={7} style={{ filter: 'brightness(0) invert(1)' }} />
        )}
      </div>
    </div>
    <span className="text-[14px] font-light leading-5 transition-colors duration-150 text-[#252525]">
      {label}
    </span>
  </label>
)

const Divider = () => <div className="border-t border-[#4E0A0B14] my-1" />

const PriceRangeSlider: React.FC<{
  value: PriceRange
  min: number
  max: number
  onChange: (range: PriceRange) => void
}> = ({ value, min, max, onChange }) => {
  const gap = 500

  const toPercent = (v: number) => ((v - min) / (max - min)) * 100

  const clamp = (val: number, minVal: number, maxVal: number) =>
    Math.min(Math.max(val, minVal), maxVal)

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawMin = Number(e.target.value)
    const newMin = clamp(rawMin, min, value.max - gap)
    onChange({ ...value, min: newMin })
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawMax = Number(e.target.value)
    const newMax = clamp(rawMax, value.min + gap, max)
    onChange({ ...value, max: newMax })
  }

  const handleMinInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, '')
    const numValue = rawValue === '' ? 0 : Number(rawValue)
    const newMin = Math.min(numValue, value.max - gap)
    onChange({ ...value, min: newMin })
  }

  const handleMaxInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, '')
    const numValue = rawValue === '' ? 0 : Number(rawValue)
    const newMax = Math.max(numValue, value.min + gap)
    onChange({ ...value, max: newMax })
  }

  const minPct = toPercent(value.min)
  const maxPct = toPercent(value.max)

  return (
    <div className="space-y-4">
      <div className="relative h-6 mt-4 ml-2.5 mr-2.5">
        <div className="absolute top-1/2 left-0 right-0 h-[6px] -translate-y-1/2 rounded-full bg-[#F2EEE8]" />

        <div
          className="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-[#D35565]"
          style={{
            left: `${minPct}%`,
            width: `${maxPct - minPct}%`,
          }}
        />

        <input
          type="range"
          min={min}
          max={max}
          step={100}
          value={value.min}
          onChange={handleMinChange}
          className="range-input range-input-min absolute top-1/2 left-0 w-full -translate-y-1/2 appearance-none bg-transparent"
        />

        <input
          type="range"
          min={min}
          max={max}
          step={100}
          value={value.max}
          onChange={handleMaxChange}
          className="range-input range-input-max absolute top-1/2 left-0 w-full -translate-y-1/2 appearance-none bg-transparent"
        />

        <div
          className="absolute top-1/2 z-10 w-6 h-6 rounded-full bg-white border-[3px] border-[#D35565] shadow-[0_2px_6px_rgba(211,85,101,0.3)] -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 group-hover:scale-110"
          style={{ left: `${minPct}%` }}
        />

        <div
          className="absolute top-1/2 z-10 w-6 h-6 rounded-full bg-white border-[3px] border-[#D35565] shadow-[0_2px_6px_rgba(211,85,101,0.3)] -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 group-hover:scale-110"
          style={{ left: `${maxPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <div className="group/input border border-[#393A1B26] bg-white  flex items-center px-3 py-2.5 w-full transition-all duration-200 focus-within:border-[#D35565] focus-within:shadow-[0_0_0_1px_#D35565]">
          <span className="text-[12px] text-[#2525257A] font-medium mr-2">PKR</span>
          <input
            type="text"
            value={value.min === 0 ? '0' : value.min.toLocaleString()}
            onChange={handleMinInputChange}
            className="w-full bg-transparent text-[15px] text-[#252525] font-medium leading-4 outline-none"
          />
        </div>

        <div className="shrink-0 w-3 h-[2px] bg-[#393A1B33]" />

        <div className="group/input border border-[#393A1B26] bg-white  flex items-center px-3 py-2.5 w-full transition-all duration-200 focus-within:border-[#D35565] focus-within:shadow-[0_0_0_1px_#D35565]">
          <span className="text-[12px] text-[#2525257A] font-medium mr-2">PKR</span>
          <input
            type="text"
            value={value.max === 0 ? '0' : value.max.toLocaleString()}
            onChange={handleMaxInputChange}
            className="w-full bg-transparent text-[15px] text-[#252525] font-medium leading-4 outline-none"
          />
        </div>
      </div>

      <style jsx>{`
        .range-input {
          pointer-events: none;
        }

        .range-input-min {
          z-index: 6;
        }

        .range-input-max {
          z-index: 7;
        }

        .range-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 9999px;
          background: transparent;
          cursor: pointer;
          pointer-events: auto;
        }

        .range-input::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border: none;
          border-radius: 9999px;
          background: transparent;
          cursor: pointer;
          pointer-events: auto;
        }

        .range-input::-webkit-slider-runnable-track {
          background: transparent;
        }

        .range-input::-moz-range-track {
          background: transparent;
        }
      `}</style>
    </div>
  )
}

const getAllCategoryLabel = (categoryName: string) => {
  const normalized = categoryName.trim().toLowerCase()
  const plural = normalized.endsWith('s') ? normalized : `${normalized}s`
  return `All ${plural}`
}

const sortKeyById = {
  newest: 'newest',
  priceHighLow: 'price_high_to_low',
  priceLowHigh: 'price_low_to_high',
} as const

const Filters: React.FC<FiltersProps> = ({
  categories = [],
  productTypes = [],
  subtypes = [],
  subtypeLabel,
  sizes = [],
  onFiltersChange,
  isOpen = false,
  onclose,
  initialSelectedCategoryId,
}) => {
  const [search, setSearch] = useState('')

  const [sortChecks, setSortChecks] = useState<Record<string, boolean>>({
    newest: false,
    priceHighLow: false,
    priceLowHigh: false,
  })

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialSelectedCategoryId ? [initialSelectedCategoryId] : []
  )
  const [selectedProductTypeId, setSelectedProductTypeId] = useState<string | undefined>(undefined)
  const [selectedStyleIds, setSelectedStyleIds] = useState<string[]>([])
  const [selectedSubtypeIds, setSelectedSubtypeIds] = useState<string[]>([])
  const [selectedSizeCodes, setSelectedSizeCodes] = useState<string[]>([])
  const [selectedStockStatus, setSelectedStockStatus] = useState<'in_stock' | 'out_of_stock' | undefined>(undefined)
  const [priceRange, setPriceRange] = useState<PriceRange>({ min: 0, max: 20000 })

  // rating filters 
  const [selectedRating, setSelectedRating] = useState<number>(0)
  const [hoverRating, setHoverRating] = useState<number>(0)

  const visibleCategories = useMemo(() => {
    return productTypes.filter(
      (category) => Array.isArray(category.styles) && category.styles.length > 0
    )
  }, [productTypes])

  useEffect(() => {
    if (initialSelectedCategoryId) {
      setSelectedCategories((prev) =>
        prev.includes(initialSelectedCategoryId) ? prev : [...prev, initialSelectedCategoryId]
      )
    }
  }, [initialSelectedCategoryId])

  const toggleCategory = useCallback((id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }, [])

  const toggleSize = useCallback((code: string) => {
    setSelectedSizeCodes((prev) =>
      prev.includes(code) ? prev.filter(item => item !== code) : [...prev, code]
    )
  }, [])

  const toggleSubtype = useCallback((id: string) => {
    setSelectedSubtypeIds((prev) =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }, [])

  const toggleStyle = useCallback((id: string) => {
    setSelectedStyleIds((prev) =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }, [])

  const toggleSort = useCallback((id: string) => {
    setSortChecks((prev) => {
      const isAlreadySelected = prev[id]

      if (isAlreadySelected) {
        return {
          newest: false,
          priceHighLow: false,
          priceLowHigh: false,
        }
      }

      return {
        newest: id === 'newest',
        priceHighLow: id === 'priceHighLow',
        priceLowHigh: id === 'priceLowHigh',
      }
    })
  }, [])

  const toggleCategoryStyle = useCallback((categoryId: string, styleId: string) => {
    const category = visibleCategories.find((item) => item.id === categoryId)

    if (!category) {
      return
    }

    if (styleId === 'all') {
      setSelectedStyleIds([])
      setSelectedProductTypeId((prev) => (prev === categoryId ? undefined : categoryId))
      return
    }

    setSelectedProductTypeId(categoryId)
    toggleStyle(styleId)
  }, [visibleCategories, toggleStyle])

  useEffect(() => {
    if (!onFiltersChange) {
      return
    }

    const debounceId = window.setTimeout(() => {
      const selectedSortId = Object.keys(sortChecks).find(
        (key) => sortChecks[key]
      ) as keyof typeof sortKeyById | undefined

      const nextFilters: UserProductsQueryParams = {}
      const trimmedSearch = search.trim()

      if (trimmedSearch) {
        nextFilters.search = trimmedSearch
      }

      // Only send price filter if user moved from default full range.
      if (priceRange.min > 0) {
        nextFilters.min_price = priceRange.min
      }

      if (priceRange.max < 20000) {
        nextFilters.max_price = priceRange.max
      }

      if (selectedSortId) {
        const sortKey = sortKeyById[selectedSortId]
        if (sortKey === 'newest') {
          nextFilters.newest = true
        }
        if (sortKey === 'price_high_to_low') {
          nextFilters.price_high_to_low = true
        }
        if (sortKey === 'price_low_to_high') {
          nextFilters.price_low_to_high = true
        }
      }

      if (selectedCategories.length > 0) {
        (nextFilters as any).category = selectedCategories
      }

      if (selectedStyleIds.length > 0) {
        (nextFilters as any).style = selectedStyleIds
      }

      if (selectedSubtypeIds.length > 0) {
        (nextFilters as any).product_sub_type_id = selectedSubtypeIds
      }

      if (selectedStockStatus) {
        nextFilters.stock_status = selectedStockStatus
      }

      if (selectedSizeCodes.length > 0) {
        (nextFilters as any).size = selectedSizeCodes
      }
      //RATING 
      if (selectedRating > 0) {
        nextFilters.rating = selectedRating
      }

      onFiltersChange(nextFilters)
    }, 500)

    return () => window.clearTimeout(debounceId)
  }, [onFiltersChange, priceRange.max, priceRange.min, search, selectedCategories, selectedSizeCodes, selectedStockStatus, selectedStyleIds, selectedSubtypeIds, sortChecks, selectedRating, subtypes])

  const sectionLabel = 'text-[16px] tobia-medium text-[#252525] leading-5 tracking-wide'

  return (
    <>

      <div
        className={`
        fixed inset-0 z-10 bg-black/40 transition-opacity duration-300 sm:hidden
        ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
      `}
        onClick={onclose}
      />

      {/* <div className="min-w-[243px] w-[243px]"> */}
      <div
        className={`
        fixed top-0 left-0 h-full  z-70 bg-white overflow-y-auto px-4 py-6
        transition-transform duration-300 ease-in-out
        sm:static sm:h-auto sm:z-auto sm:bg-transparent sm:overflow-visible sm:px-0 sm:py-0
        sm:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        min-w-[243px] w-[243px]
      `}
      >
        {/* Close button — mobile only */}
        <button
          onClick={onclose}
          className="sm:hidden mb-4 ml-auto flex items-center justify-end text-[#252525] text-sm"
        >
          ✕ Close
        </button>

        <div className='mb-6 mt-11'>
          <div className='flex justify-between w-full'>
            <p className='tobia-medium text-[20px] leading-6 text-[#252525]'>Filters</p>
            <span
              onClick={() => {
                setSearch('')
                setSortChecks({ newest: false, priceHighLow: false, priceLowHigh: false })
                setSelectedCategories(initialSelectedCategoryId ? [initialSelectedCategoryId] : [])
                setSelectedProductTypeId(undefined)
                setSelectedStyleIds([])
                setSelectedSubtypeIds([])
                setSelectedSizeCodes([])
                setSelectedStockStatus(undefined)
                setPriceRange({ min: 0, max: 20000 })
                setSelectedRating(0)
                setHoverRating(0)
              }}
              className='font-normal text-[14px] leading-5 text-[#D35565] underline cursor-pointer'>Reset all</span>
          </div>
          <p className="text-[16px] mt-6 leading-5 text-[#2525257A] tobia-normal">
            Search by product
          </p>
          <div className="relative w-full mt-3">
            <Image
              src="/images/icons/search.svg"
              alt="search"
              width={20}
              height={20}
              className="absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              placeholder="Search here..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-[#FFFFFF66] border border-[#393A1B3D] text-[#393A1B99] placeholder:text-[#393A1B99] text-[14px] tobia-light leading-5 outline-none  py-2.5 pl-10 pr-3 w-full focus:border-[#393A1B80] transition-colors duration-150"
            />
          </div>
        </div>

        {subtypes.length > 0 && (
          <>
            <Divider />
            <div className="space-y-4 mt-6">
              <p className={sectionLabel}>{subtypeLabel ?? 'Collection'}</p>
              {subtypes.map((s) => (
                <Checkbox
                  key={s.id}
                  id={`subtype-${s.id}`}
                  label={s.name}
                  checked={selectedSubtypeIds.includes(s.id)}
                  onChange={() => toggleSubtype(s.id)}
                />
              ))}
            </div>
          </>
        )}

        {sizes.length > 0 && (
          <>
            <div className="space-y-4 my-6">
              <p className={sectionLabel}>Size</p>
              <div className="space-y-4">
                {sizes.map((size) => (
                  <Checkbox
                    key={size.code}
                    id={`size-${size.code}`}
                    label={size.label}
                    checked={selectedSizeCodes.includes(size.code)}
                    onChange={() => toggleSize(size.code)}
                  />
                ))}
              </div>
            </div>
            <Divider />
          </>
        )}

        <div className="space-y-4 my-6">
          <p className={sectionLabel}>Price Range</p>
          <PriceRangeSlider
            value={priceRange}
            min={0}
            max={20000}
            onChange={setPriceRange}
          />
        </div>


        {/* 
        {categories.length > 0 && (
          <>
            <Divider />
            <div className="space-y-4 my-6">
              <p className={sectionLabel}>Categories</p>
              <div className="space-y-4">
                {categories.map((category) => (
                  <Checkbox
                    key={category.id}
                    id={`category-${category.id}`}
                    label={category.name}
                    checked={selectedCategories.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                  />
                ))}
              </div>
            </div>
          </>
        )} */}
        {categories.length > 0 && (
          <>
            <Divider />
            <div className="space-y-4 my-6">
              <p className={sectionLabel}>Categories</p>
              <div className="space-y-4">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex items-center gap-2.5 cursor-pointer group select-none"
                    onClick={() => toggleCategory(category.id)}
                  >
                    {/* Radio circle */}
                    <div className={`
              relative shrink-0 w-[20px] h-[20px] rounded-full border-2 flex items-center justify-center transition-all duration-150
              ${selectedCategories.includes(category.id)
                        ? 'border-[#D35565]'
                        : 'border-[#252525]'
                      }
            `}>
                      {selectedCategories.includes(category.id) && (
                        <div className="w-[12px] h-[12px] rounded-full bg-[#D35565]" />
                      )}
                    </div>
                    <span className="text-[14px] mb-[2px] font-light leading-5 text-[#252525]">
                      {category.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {/* 
        <div className="space-y-4 my-6">
          <p className={sectionLabel}>Availability</p>
          <div className="space-y-4">
            <Checkbox
              id="in_stock"
              label="In - stock"
              checked={selectedStockStatus === 'in_stock'}
              onChange={() => setSelectedStockStatus((prev) => (prev === 'in_stock' ? undefined : 'in_stock'))}
            />
            <Checkbox
              id="out_of_stock"
              label="Out of stock"
              checked={selectedStockStatus === 'out_of_stock'}
              onChange={() => setSelectedStockStatus((prev) => (prev === 'out_of_stock' ? undefined : 'out_of_stock'))}
            />
          </div>
        </div>

        <Divider />

        <div className="space-y-4 my-6">
          <p className={sectionLabel}>Rating</p>
          <div className="flex items-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setSelectedRating((prev) => (prev === star ? 0 : star))}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-0 bg-transparent border-none cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95"
                aria-label={`Rate ${star} star${star !== 1 ? 's' : ''}`}
              >
                <Star
                  size={22}
                  strokeWidth={1.5}
                  className="transition-colors duration-150"
                  style={{
                    stroke: (hoverRating || selectedRating) >= star ? '#FF9AA7' : '#252525',
                    fill: (hoverRating || selectedRating) >= star ? '#FF9AA7' : 'transparent',
                  }}
                />
              </button>
            ))}
          </div>
        </div> */}
      </div>
    </>
  )
}

export default Filters