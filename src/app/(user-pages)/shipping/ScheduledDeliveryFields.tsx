'use client'

import React, { useRef } from 'react'
import TimeSlotDropdown from './TimeSlotDropdown'

type Props = {
  deliveryDate: string
  deliveryTime: string
  onDateChange: (value: string) => void
  onTimeChange: (value: string) => void
  errors: Record<string, string>
}

const baseField = 'w-full bg-transparent p-3 text-[14px] outline-none cursor-pointer border'

const getFieldClass = (errors: Record<string, string>, field: string) =>
  `${baseField} ${errors[field] ? 'border-[#D35565]' : 'border-[#25252533]'}`

const ScheduledDeliveryFields = ({
  deliveryDate,
  deliveryTime,
  onDateChange,
  onTimeChange,
  errors,
}: Props) => {
  const dateRef = useRef<HTMLInputElement>(null)
  const timeRef = useRef<HTMLInputElement>(null)

  const openPicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    const input = ref.current
    if (!input) return

    if (typeof input.showPicker === 'function') {
      input.showPicker()
    } else {
      input.focus()
      input.click()
    }
  }

  return (
    <>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="relative w-full">
          <div className="flex flex-col space-y-2">
            <label
              htmlFor="deliveryDate"
              className="text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]"
            >
              Delivery date
            </label>

            <input
              id="deliveryDate"
              ref={dateRef}
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={deliveryDate}
              onChange={(e) => {
                const selected = e.target.value
                const today = new Date().toISOString().split('T')[0]

                if (selected < today) return

                onDateChange(selected)
              }}
              onClick={(e) => {
                if (typeof e.currentTarget.showPicker === 'function') {
                  e.currentTarget.showPicker()
                }
              }}
              className={getFieldClass(errors, 'deliveryDate')}
            />
          </div>
        </div>

        <div className="relative w-full">
          <TimeSlotDropdown
            value={deliveryTime}
            onChange={onTimeChange}
            error={errors?.deliveryTime}
            selectedDate={deliveryDate ? new Date(deliveryDate) : null}
            floating
            className="w-full bg-transparent text-[14px]"
          />
        </div>
      </div>

      {errors.deliveryDate && (
        <p className="mt-2 text-[12px] text-brand-contrast">
          Preferred delivery date is required for scheduled delivery.
        </p>
      )}

      {errors.deliveryTime && (
        <p className="mt-1 text-[12px] text-brand-contrast">
          Preferred delivery time is required for scheduled delivery.
        </p>
      )}
    </>
  )
}

export default ScheduledDeliveryFields