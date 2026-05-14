'use client'

import Image from 'next/image'

type BasketSizeOption = {
  id: string
  label: string
  image: string
  sizeCode?: string
  minItems?: number
  maxItems?: number
}

type Props = {
  selected: string
  onSelect: (id: string) => void
  onBack: () => void
  onContinue: () => void
  options?: BasketSizeOption[]
  isLoading?: boolean
  message?: string
}

export default function BasketSizeSection({
  selected,
  onSelect,
  onBack,
  onContinue,
  options = [],
  isLoading = false,
  message = '',
}: Props) {
  const showMessage = Boolean(message) || (!isLoading && options.length === 0)
  const messageText = message || 'No basket sizes available.'

  return (
    <section id="basket-size" className="scroll-mt-24">
      <h2 className="text-[24px] sm:text-[28px] tobia-normal text-[#111111] mb-5 sm:mb-10">
        Pick a size for your basket
      </h2>

      {isLoading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="h-[72px] animate-pulse border border-[#2525251A] bg-[#F4F2EC]"
            />
          ))}
        </div>
      )}

      {!isLoading && showMessage && (
        <div className="rounded-md border border-dashed border-[#25252533] p-4 text-sm text-[#8E8A83]">
          {messageText}
        </div>
      )}

      {!isLoading && options.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:gap-4 sm:grid-cols-4">
          {options.map((size) => {
            const isSelected = selected === size.id

            return (
              <button
                key={size.id}
                type="button"
                onClick={() => onSelect(size.id)}
                className={`flex min-h-[72px] items-center justify-center border px-4 py-5 text-center transition-all duration-200
                  ${
                    isSelected
                      ? 'border-[#D35565] bg-[#FFFFFF]'
                      : 'border-transparent bg-[#FFFFFF] hover:border-[#D3556533]'
                  }
                `}
              >
                <span
                  className={`flex items-center gap-4 text-[16px] sm:text-[20px] leading-6 tobia-normal ${
                    isSelected ? 'text-[#252525]' : 'text-[#3A3A3A]'
                  }`}
                >
                  {size.label}

                  {isSelected && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D35565] shrink-0">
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
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
