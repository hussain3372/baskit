'use client'

import { useState } from 'react'
import Image from 'next/image'

type BasketTypeOption = {
  id: string
  label: string
  image?: string
  tags?: string[]  // Adjusted to an array of strings
  description?: string
}

type Props = {
  selected: string
  onSelect: (id: string) => void
  onContinue: () => void
  options?: BasketTypeOption[]
  isLoading?: boolean
  message?: string
}

export default function BasketTypeSection({
  selected,
  onSelect,
  onContinue,
  options = [],
  isLoading = false,
  message = '',
}: Props) {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})

  const showMessage = Boolean(message) || (!isLoading && options.length === 0)
  const messageText = message || 'No basket types available.'

  return (
    <section id="basket-type" className="scroll-mt-24">
      <h2 className="text-[24px] sm:text-[28px] tobia-normal text-[#111111] mb-5 sm:mb-10">
        Pick your category type
      </h2>

      {isLoading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((skeleton) => (
            <div
              key={skeleton}
              className="overflow-hidden border border-[#2525251A] bg-white animate-pulse"
            >
              <div className="h-[220px] bg-[#EEE9DE]" />
              <div className="space-y-3 p-4">
                <div className="h-6 w-24 rounded-full bg-[#EEE9DE]" />
                <div className="h-6 w-2/3 bg-[#EEE9DE]" />
                <div className="h-5 w-5/6 bg-[#EEE9DE]" />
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {options.map((type) => {
            const isSelected = selected === type.id
            const imageUnavailable = !type.image || brokenImages[type.id]

            return (
              <button
                key={type.id}
                type="button"
                onClick={() => onSelect(type.id)}
                className={`relative overflow-hidden border bg-white text-left transition-all duration-200
                  ${isSelected
                    ? 'border-[#D35565]'
                    : 'border-transparent hover:border-[#D3556533]'
                  }
                `}
              >
                {/* Selected check */}
                {isSelected && (
                  <span className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#D35565] text-white shadow-sm">
                    <svg
                      width="10"
                      height="8"
                      viewBox="0 0 10 8"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M1 4L3.5 6.5L9 1"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}

                {/* Image */}
                <div className="relative h-[180px] sm:h-[200px] lg:h-[220px] w-full bg-[#E9DDCC]">
                  {imageUnavailable ? (
                    <div className="flex h-full w-full items-center justify-center px-4 text-center text-sm text-[#8E8A83]">
                      Image arriving soon
                    </div>
                  ) : (
                    <img
                      src={type.image}
                      alt={type.label}
                      className="h-full w-full object-cover"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [type.id]: true,
                        }))
                      }
                    />
                  )}
                </div>

                {/* Content */}
                <div className="bg-white p-4 sm:p-5">
                  {/* Render tags */}
                  {type.tags && (
                    <div className="flex gap-2">
                      {type.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex rounded-full bg-[#F9EDEF] px-3 py-1 text-[12px] leading-4 text-[#D17A86]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <h3 className="mt-3 text-[20px] sm:text-[24px] leading-7 tobia-medium text-[#252525]">
                    {type.label || "Untitled"}
                  </h3>

                  <p className="mt-2 text-[16px] sm:text-[20px] leading-5 sm:leading-6 font-light text-[#252525CC]">
                    {type.description || "No description available."}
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
