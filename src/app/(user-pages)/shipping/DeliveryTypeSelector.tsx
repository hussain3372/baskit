'use client'

import React from 'react'

type Props = {
  value: 'instant' | 'scheduled'
  onChange: (value: 'instant' | 'scheduled') => void
  billingSame: boolean
  onBillingSameChange: (value: boolean) => void
}

const DeliveryTypeSelector = ({ value, onChange,billingSame,onBillingSameChange }: Props) => {
  return (
    <div className='mt-3 '>
      <span className='mt-2 text-[14px] leading-5 font-normal'>
        Delivery
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
        <label
          className={`border whitespace-nowrap p-2 text-[14px] gap-3 flex items-center  cursor-pointer ${value === 'instant' ? 'border-[#252525] text-[#252525]' : 'border-[#25252533] text-[#25252599]'
            }`}
        >
          <input
            type="radio"
          className="accent-[#252525]"
            checked={value === 'instant'}
            onChange={() => onChange('instant')}
          />
          Instant delivery (2-4 hours)
          <img src="/images/icons/van.svg" alt="" className='w-5 h-5 -pr-2' />
        </label>

        <label
          className={`border p-3 text-[14px] cursor-pointer ${value === 'scheduled' ? 'border-[#252525] text-[#252525]' : 'border-[#25252533] text-[#25252599]'
            }`}
        >
          <input
            type="radio"
            
            className="mr-2 accent-[#252525]"
            checked={value === 'scheduled'}
            onChange={() => onChange('scheduled')}
          />
          Schedule delivery
        </label>
      </div>
      {/* <label className="mt-5 flex items-center gap-2 text-[14px] text-[#25252599]">
        <input
          type="checkbox"
          checked={billingSame}
          onChange={(e) => onBillingSameChange(e.target.checked)}
          className="h-4 w-4 accent-black"
        />
        Billing address is the same as delivery address.
      </label> */}
    </div>
  )
}

export default DeliveryTypeSelector