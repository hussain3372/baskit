'use client'

import { useState } from 'react'
import Image from 'next/image'

type BasketWrapOption = {
  id: string
  label: string
  image?: string
  description?: string
}

type Props = {
  selected: string
  onSelect: (id: string) => void
  onContinue?: () => void
  options?: BasketWrapOption[]
  isLoading?: boolean
  message?: string
}

export default function BasketWrapSection({
  selected,
  onSelect,
  onContinue,
  options = [],
  isLoading = false,
  message = '',
}: Props) {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})

  const showMessage = Boolean(message) || (!isLoading && options.length === 0)
  const messageText = message || 'No basket wraps available.'

  return (
    <section id="basket-wrap" className="scroll-mt-24">
      <h2 className="text-[24px] sm:text-[28px] tobia-normal text-[#111111] mb-5 sm:mb-10">
        Pick your basket style
      </h2>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="overflow-hidden border border-[#2525251A] bg-white animate-pulse"
            >
              <div className="h-[150px] bg-[#EEE9DE]" />
              <div className="p-4">
                <div className="mx-auto h-5 w-32 bg-[#EEE9DE]" />
                <div className="mx-auto mt-2 h-4 w-40 bg-[#EEE9DE]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && showMessage && (
        <div className="rounded-md border border-dashed border-[#25252533] p-4 text-sm text-[#8E8A83]">
          {messageText}
        </div>
      )}

      {!isLoading && options.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {options.map((wrap) => {
            const isSelected = selected === wrap.id
            const imageUnavailable = !wrap.image || brokenImages[wrap.id]

            return (
              <button
                key={wrap.id}
                type="button"
                onClick={() => onSelect(wrap.id)}
                className={`relative overflow-hidden border bg-white text-left transition-all duration-200 ${
                  isSelected
                    ? 'border-[#D35565]'
                    : 'border-transparent hover:border-[#D3556533]'
                }`}
              >
                {/* Image */}
                <div className="relative flex h-[150px] w-full items-center justify-center bg-[#E8E0D3] sm:h-[150px]">
                  {imageUnavailable ? (
                    <div className="flex h-full w-full items-center justify-center border border-dashed border-[#25252533] px-4 text-center text-xs text-[#8E8A83]">
                      Image arriving soon
                    </div>
                  ) : (
                    <Image
                      src={wrap.image || ''}
                      width={140}
                      height={140}
                      alt={wrap.label}
                      className="h-full w-full object-cover"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [wrap.id]: true,
                        }))
                      }
                    />
                  )}
                </div>

                {/* Content */}
                <div className="bg-white px-4 py-3 text-center">
                  <h3 className="text-[18px] leading-6 tobia-normal text-[#252525] sm:text-[20px]">
                    {wrap.label}
                  </h3>

                  <p className="mt-1 text-[14px] leading-4 font-light text-[#252525CC] sm:text-[16px]">
                    “{wrap.description || getWrapDescription(wrap.label)}”
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}

function getWrapDescription(label: string) {
  const value = label.toLowerCase()

  if (value.includes('gold')) return 'Warm, timeless, celebratory'
  if (value.includes('pastel')) return 'Light & graceful'
  if (value.includes('neutral')) return 'Clean, modern, understated'
  if (value.includes('red')) return 'Bold & celebratory'

  return 'Elegant styling for your basket'
}