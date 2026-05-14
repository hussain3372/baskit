'use client'

import React, { useState, useRef, useEffect } from 'react'
import type { ProductSortKey } from '@/api/userProducts/types'

// ---------- Types ----------
export type SelectOption = { label: string; value: string }

// ---------- FIXED OPTIONS ----------
export const DEFAULT_SORT_OPTIONS: SelectOption[] = [
  { label: 'Newest', value: 'newest' },
  { label: 'Oldest', value: 'oldest' },
  { label: 'Price: Low to High', value: 'low-to-high' },
  { label: 'Price: High to Low', value: 'high-to-low' },
  { label: 'Name: A-Z', value: 'A-Z' },
  { label: 'Name: Z-A', value: 'Z-A' },
]

// ---------- CustomSelect (REDESIGNED UI) ----------
export const CustomSelect = ({
  options,
  value,
  onChange,
}: {
  options: SelectOption[]
  value: string
  onChange: (val: string) => void
}) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative w-full min-w-[150px]">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2.5 px-4 py-3 border-2 transition-all duration-200 w-full justify-between
          ${open
            ? 'border-[#252525] bg-[#F5F1E8] text-[#252525]'
            : 'border-[#25252514] bg-white text-[#252525] hover:border-[#2525253D]'
          }`}
      >
        <span className="text-sm font-medium truncate">{selected?.label}</span>
        <svg
          className={`w-4 h-4 text-[#252525] shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="none"
        >
          <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 bg-white border-2 border-[#25252514] shadow-lg z-20 min-w-full overflow-hidden">
          <ul className="divide-y divide-[#25252508]">
            {options.map((opt, i) => (
              <li key={i}>
                <button
                  onClick={() => {
                    onChange(opt.value)
                    setOpen(false)
                  }}
                  className={`w-full text-left px-4 py-3 text-sm transition-all duration-150 font-medium ${
                    opt.value === value
                      ? 'text-[#252525] bg-[#F5F1E8]'
                      : 'text-[#252525B3] hover:bg-[#FAF8F5] hover:text-[#252525]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {opt.value === value && (
                      <svg
                        className="w-4 h-4 text-[#FF8696] shrink-0"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                    {opt.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ---------- SortToggle (UNCHANGED UI) ----------
export const SortToggle = ({
  asc,
  onToggle,
}: {
  asc: boolean
  onToggle: () => void
}) => (
  <button
    onClick={onToggle}
    className="flex items-center justify-center w-11 h-10 py-2 px-3 border border-[#2525253D] bg-[#FFFFFF66] hover:border-[#252525] transition-colors duration-200"
    title={asc ? 'Sort ascending' : 'Sort descending'}
  >
    <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#252525]">
      <path
        d="M5 3v10M5 13l-2-2M5 13l2-2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 13V3M11 3L9 5M11 3l2 2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: asc ? 1 : 0.35 }}
      />
    </svg>
  </button>
)

// ---------- SortBar ----------
export const SortBar = ({
  sortBy,
  onSortChange,
  options = DEFAULT_SORT_OPTIONS,
}: {
  sortBy: ProductSortKey | string
  onSortChange: (val: ProductSortKey) => void
  options?: SelectOption[]
}) => (
  <div className="flex items-center gap-2 mb-4">
    <CustomSelect
      options={options}
      value={sortBy}
      onChange={(val) => onSortChange(val as ProductSortKey)}
    />
  </div>
)