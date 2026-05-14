'use client'

import React from 'react'
import Image from 'next/image'
import type { ShippingForm } from './types'

type Props = {
  form: ShippingForm
  setField: <K extends keyof ShippingForm>(key: K, value: ShippingForm[K]) => void
}

const PaymentSection = ({ form, setField }: Props) => {
  return (
    <section className="mt-10">
      <h2 className="text-[24px] leading-8 tobia-medium text-[#252525]">Payment</h2>

      <div className="mt-4 grid grid-cols-1 gap-3">
        <label
          className={`border p-3 flex justify-between  text-[14px] cursor-pointer ${form.paymentMethod === 'COD' ? 'border-[#252525]' : 'border-[#25252533]'
            }`}
        >
          <div>
            <input
              type="radio"
              className="mr-2"
              checked={form.paymentMethod === 'COD'}
              onChange={() => setField('paymentMethod', 'COD')}
            />
            Cash on delivery
          </div>
          <div className="relative w-8 h-6">
            <Image src="/images/icons/cash.svg" alt="Cash" fill className="object-contain" />
          </div>
        </label>

        <label className="border flex justify-between p-3 text-[14px] border-[#25252533] opacity-40 cursor-not-allowed select-none">
          <div>
            <input type="radio" className="mr-2" disabled />
            EasyPaisa — <span className="text-[12px]">Coming Soon</span>
          </div>
          <div className="relative w-12 h-6">
            <Image src="/images/icons/easypaisa.svg" alt="easypaisa" fill className="object-contain" />
          </div>
        </label>

        <label className="border flex justify-between p-3 text-[14px] border-[#25252533] opacity-40 cursor-not-allowed select-none">
          <div>
            <input type="radio" className="mr-2" disabled />
            JazzCash — <span className="text-[12px]">Coming Soon</span>
          </div>
          <div className="relative w-12 h-6">
            <Image src="/images/icons/jazzcash.svg" alt="jazzcash" fill className="object-contain" />
          </div>
        </label>

        <label className="border flex justify-between  p-3 text-[14px] border-[#25252533] opacity-40 cursor-not-allowed select-none">
          <div>
            <input type="radio" className="mr-2" disabled />
            Debit/Credit Card — <span className="text-[12px]">Coming Soon</span>
          </div>
          <div className="relative w-10 h-6">
            <Image src="/images/icons/card.svg" alt="card" fill className="object-contain" />
          </div>
        </label>
      </div>

      <label className="mt-5 flex items-center gap-2 text-[14px] text-[#25252599]">
        <input
          type="checkbox"
          checked={form.billingSame}
          onChange={(e) => setField('billingSame', e.target.checked)}
          className="h-4 w-4 accent-black"
        />
        Billing address is the same as delivery address.
      </label>
    </section>
  )
}

export default PaymentSection
