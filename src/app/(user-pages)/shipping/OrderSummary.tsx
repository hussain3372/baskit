'use client'

import React from 'react'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { formatPrice, getCartSelectionEntries } from '@/utils/cart'
import Link from 'next/link'

type Props = {
  items: any[]
  subtotal: number
  totalItems: number
  orderTotal: number
  deliveryCharge: number
  discountCode: string
  setDiscountCode: (value: string) => void
  onPlaceOrder: () => void
  isPlacingOrder: boolean
  submitError: string
  errors: Record<string, string>
}

const OrderSummary = ({
  items,
  subtotal,
  totalItems,
  orderTotal,
  deliveryCharge,
  discountCode,
  setDiscountCode,
  onPlaceOrder,
  isPlacingOrder,
  submitError,
  errors,
}: Props) => {
  return (
    <aside className='bg-[#FFFFFF] p-5 sticky top-15  justify-self-start self-start max-w-[560px] w-full justify-self-start'>
      <h2 className="text-[24px] leading-7 tobia-medium text-[#252525]">
        Order summary
      </h2>

      <div className="mt-5 space-y-3 ">
        {items.map((item) => (
          <div key={item.id} className="flex items-center sm:gap-3 gap-1 bg-[#F7F6EA] p-1 sm:p-3">
            {/* <div className="h-6 w-6 rounded-full bg-[#252525] text-white text-[12px] flex items-center justify-center">
              {item.quantity}
            </div> */}

            <div className="relative h-[80px] sm:h-[120px] sm:w-40 w-35  overflow-hidden shrink-0">
              <ImageWithEmptyState
                src={item.imageUrl}
                alt={item.name}
                className="object-contain"
                sizes="56px"
              />
            </div>

            <div className="flex-1">
              <div className='flex sm:justify-between items-center mr-2 sm:mr-0'>
                <div className='flex flex-col'>

                  <p className="sm:text-[20px] text-[16px] font-medium  leading-6 text-[#252525]">{item.name}</p>
                  <div className="text-[#252525] text-[14px] sm:hidden mt-1 flex gap-1 items-center">
                    Qty :
                    <div className='bg-black text-white text-[14px] flex items-center justify-center rounded-full h-4 w-4'>
                      {item.quantity}
                    </div> 
                      

                  </div>
                  <p className="sm:text-[16px] text-[14px] leading-5 text-[#252525] tobia-normal mt-3">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </p>
                </div>
                <div className="sm:h-7 sm:w-7 h-5 w-5 rounded-full bg-[#252525] text-white text-[14px] hidden sm:flex items-center justify-center ">
                  {item.quantity}
                </div>
              </div>

              {/* {getCartSelectionEntries(item.customization).length > 0 && (
                <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
                  {getCartSelectionEntries(item.customization).map((entry) => {
                    const isColorValue =
                      typeof entry.value === 'string' &&
                      /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(entry.value.trim())

                    return (
                      <div key={entry.label} className="flex items-center gap-1">
                        <p className="text-[12px] leading-4 text-[#25252599]">
                          {entry.label}:
                        </p>

                        {isColorValue ? (
                          <span
                            className="inline-block h-4 w-4 rounded-full border border-[#25252533]"
                            style={{ backgroundColor: entry.value }}
                            title={entry.label}
                          />
                        ) : (
                          <p className="text-[12px] leading-4 text-[#252525]">
                            {entry.value}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )} */}


              {/* <div className="h-6 w-6 rounded-full bg-[#252525] text-white text-[12px] flex items-center justify-center">
              {item.quantity}
            </div> */}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 pt-4 space-y-3">
        <div className="flex items-center tobia-normal justify-between text-[16px] leading-5 text-[#252525CC]">
          <span className='font-regular'>Subtotal - {totalItems} items</span>
          <span className='text-[#252525]'>{formatPrice(subtotal)}</span>
        </div>

        <div className="flex items-center pb-5 border-b border-[#2525251F]  tobia-normal justify-between text-[16px] leading-5 text-[#252525CC]">
          <span className='font-regular'>Delivery charges</span>
          <span className='text-[#252525]'>{formatPrice(deliveryCharge)}</span>
        </div>

        <div className="flex items-center justify-between  pt-3 text-[20px] leading-6  text-[#252525]">
          <span className='tobia-medium'>Total</span>
          <span className='font-medium'>{formatPrice(orderTotal)}</span>
        </div>
      </div>
      <div className="mt-8 mb-5 flex items-center gap-3">
        <Link
          href="/checkout"
          className="border flex-1 border-[#252525] text-center py-3 text-[18px] leading-6 text-[#252525] hover:bg-[#f5f0e8] transition-colors"
        >
          Go Back
        </Link>

        <button
          onClick={onPlaceOrder}
          disabled={isPlacingOrder}
          className="bg-[#252525] flex-1 text-white font-normal border border-transparent px-6 py-3 text-[18px] leading-6 hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>

      {submitError && <p className="mt-3 text-[13px] text-brand-contrast">{submitError}</p>}

      {errors.mixedCart && (
        <p className="mt-2 text-[13px] text-brand-contrast">
          Please place your customized order first, then place predefined products in a
          separate order.
        </p>
      )}

      {Object.values(errors).filter((value) => value.startsWith('Missing selected size'))
        .length > 0 && (
          <p className="mt-2 text-[13px] text-brand-contrast">
            Please go back and select a size for all items before placing the order.
          </p>
        )}
      {Object.keys(errors).some(key => key.startsWith('item-greeting')) && (
        <p className="mt-2 text-[13px] text-[#D35565]">
          Please fill in the greeting card details (type, to, and from) for all items before placing the order.
        </p>
      )}
      
      {/* <div className="mt-5 flex items-center">
        <input
          value={discountCode}
          onChange={(e) => setDiscountCode(e.target.value)}
          placeholder="Add code"
          className="flex-1 border border-[#25252533] bg-transparent p-3 text-[14px] outline-none"
        />
        <button className="bg-[#252525] text-white px-5 py-3 text-[16px]">Apply</button>
      </div> */}
    </aside>
  )
}

export default OrderSummary