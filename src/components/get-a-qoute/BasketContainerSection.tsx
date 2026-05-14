'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

type BasketContainerOption = {
  id: string
  label: string
  image?: string
}

type Props = {
  selected: string
  onSelect: (id: string) => void
  onContinue: () => void
  options?: BasketContainerOption[]
  isLoading?: boolean
  message?: string
}

export default function BasketContainerSection({
  selected,
  onSelect,
  onContinue,
  options = [],
  isLoading = false,
  message = '',
}: Props) {
  const [isMounted, setIsMounted] = useState(false)
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const showMessage = Boolean(message) || (!isLoading && options.length === 0)
  const messageText = message || 'No basket containers available.'

  if (!isMounted) return null

  return (
    <section id="basket-container" className="scroll-mt-24">
      <h2 className="text-[24px] sm:text-[28px] tobia-normal text-[#111111] mb-5 sm:mb-10">
        Pick a shape for your basket
      </h2>

      {isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
          {[1, 2, 3].map((skeleton) => (
            <div key={skeleton} className="border border-[#2525251A] px-5 py-6 animate-pulse">
              <div className="h-[120px] sm:h-[140px] bg-[#EEE9DE]" />
              <div className="mt-4 h-5 bg-[#EEE9DE]" />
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
          {options.map((container) => {
            const isSelected = selected === container.id
            const imageUnavailable = !container.image || brokenImages[container.id]

            return (
              <button
                key={container.id}
                type="button"
                onClick={() => onSelect(container.id)}
                className={`relative flex min-h-[160px] flex-col items-center justify-center border bg-white px-6 py-6 transition-all duration-200
                  ${isSelected
                    ? 'border-[#D35565]'
                    : 'border-transparent hover:border-[#D3556533]'
                  }
          `}
              >
                {/* Selected check */}
                {isSelected && (
                  <span className="absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full bg-[#D35565] text-white">
                    <svg
                      width="11"
                      height="8"
                      viewBox="0 0 11 8"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M1 4L4 7L10 1"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}

                {/* Image */}
                <div className="relative flex h-[90px] w-[150px] items-center justify-center">
                  {imageUnavailable ? (
                    <div className="flex h-full w-full items-center justify-center border border-dashed border-[#25252533] px-3 text-center text-xs text-[#8E8A83]">
                      Image arriving soon
                    </div>
                  ) : (
                    <img
                      src={container.image}
                      width={150}
                      height={90}
                      alt={container.label}
                      className="h-full w-full object-contain"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [container.id]: true,
                        }))
                      }
                    />
                  )}
                </div>

                {/* Label */}
                <span className="mt-5 text-center text-[16px] leading-6 text-[#111111] tobia-medium sm:text-[24px]">
                  {container.label}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}