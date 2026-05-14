'use client'

import { X } from 'lucide-react'
import Image from 'next/image'

type Props = {
  filters: string[]
  active: string[]
  onToggle: (filter: string) => void
  onClear: () => void
}

export default function ItemFilters({ filters, active, onToggle, onClear }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <div className='border border-[#25252533] py-2 px-4'>
        <div className='flex gap-2'>
           <Image src="/images/icons/filter.svg" width={20} height={20} alt="filter" />
           <span className='font-light text-[16px] leading-5 text-[#252525]'>Filters</span>
        </div>
      </div>
      {filters.map((f) => {
        const isActive = active.includes(f)
        return (
          <button
            key={f}
            onClick={() => onToggle(f)}
            className={`flex items-center gap-2 text-[16px] leading-5 font-light px-4 py-2 border transition-all duration-150
              ${isActive
                ? 'border-[#D3556566] bg-[#D3556514] text-brand-contrast'
                : 'border-[#25252533] bg-transparent text-[#252525B8] hover:border-[#252525]'
              }
            `}
          >
            {f}
            {isActive && <X size={12} className="text-brand-contrast" />}
          </button>
        )
      })}
    </div>
  )
}
