'use client'

import React, { useState } from 'react'
import { ChevronRight, Plus } from 'lucide-react'
import Image from 'next/image'

// ---------- Types ----------
type FaqItem = {
  question: string
  answer: string
}

type FaqCategory = {
  id: string
  label: string
  faqs: FaqItem[]
}

// ---------- Data ----------
const faqCategories: FaqCategory[] = [
  {
    id: 'general',
    label: 'General FAQs',
    faqs: [
      {
        question: 'What is the Baskit?',
        answer:
          'The Baskit is an online gifting platform that helps you send thoughtfully curated baskets and bouquets for every occasion. Whether it’s a birthday, anniversary, or a simple gesture, we make gifting easy, elegant, and memorable.',
      },
      {
        question: 'What is the delivery time for same-day orders?',
        answer:
          'Orders placed before 3 PM are usually delivered within 3–5 hours. Orders placed after this time may be scheduled for the next available slot or delivered the following day, depending on availability.',
      },
      {
        question: 'Do you deliver outside Lahore?',
        answer:
          'At the moment, we operate within Lahore to ensure fast and reliable service. We are actively working on expanding to other cities across Pakistan in the near future.',
      },
      {
        question: 'Can I order multiple items in one order?',
        answer:
          'Yes, you can add multiple baskets, bouquets, or gifts to a single order. We’ll package everything carefully and deliver it together to your selected address.',
      },
    ],
  },
  {
    id: 'delivery',
    label: 'Delivery FAQs',
    faqs: [
      {
        question: 'What are your delivery timings?',
        answer:
          'We deliver daily from 9 AM to 7 PM. Same-day delivery is available for orders placed before the cut-off time, while scheduled deliveries can be arranged during checkout.',
      },
      {
        question: 'Is delivery free?',
        answer:
          'A flat delivery fee of PKR 250 is applied to all orders within Lahore.',
      },
      {
        question: 'Can I choose a specific delivery time?',
        answer:
          'Yes, you can select your preferred delivery date and time slot during checkout. While we aim to deliver within the selected window, slight delays may occur due to traffic or high demand.',
      },
      {
        question: 'What if the recipient is unavailable at delivery time?',
        answer:
          'Our delivery team will attempt to contact the recipient. If they are unavailable, we may leave the order with a neighbour or reschedule the delivery based on your instructions.',
      },
    ],
  },
  {
    id: 'platform',
    label: 'Platform FAQs',
    faqs: [
      {
        question: 'How do I create an account?',
        answer:
          'Click on the “Sign In” button and enter your email address to access your account.',
      },
      {
        question: 'Is my payment information secure?',
        answer:
          'Yes, your security is our priority. All transactions, personal information, and address details are protected with secure encryption and handled with strict confidentiality.',
      },
      {
        question: 'Can I track my order?',
        answer:
          'Yes, you can track your order anytime by going to the “Track Order” page and entering your Order ID. For a quicker experience and easy access to all your orders, we recommend signing in first and visiting the “My Orders” section.',
      },
      // {
      //   question: 'How do I use a promo code?',
      //   answer:
      //     'You can apply your promo code at checkout in the designated field. The discount will be applied instantly before payment. Please note that only one promo code can be used per order.',
      // },
    ],
  },
]

// ---------- FAQ Item ----------
const FaqAccordionItem = ({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem
  isOpen: boolean
  onToggle: () => void
}) => (
  <div className="overflow-hidden border border-[#E8E2D6] bg-[#F7F6EA] transition-all duration-300">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left sm:px-6 sm:py-5"
    >
      <span className="pr-2 text-[15px] font-light leading-6 text-[#252525] sm:text-[20px]">
        {item.question}
      </span>

      <span className="mt-0.5 flex-shrink-0 text-[#252525]">
        <Plus
          size={22}
          className={`transition-transform duration-300 sm:size-6 ${
            isOpen ? 'rotate-45' : 'rotate-0'
          }`}
        />
      </span>
    </button>

    <div
      className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
      }`}
    >
      <div className="overflow-hidden">
        <p className="px-4 pb-4 text-[14px] font-normal leading-5 text-[#252525CC] sm:px-6 sm:pb-5 sm:text-[16px] sm:leading-6">
          {item.answer}
        </p>
      </div>
    </div>
  </div>
)

// ---------- Main Component ----------
export default function FaqSection() {
  const [activeTab, setActiveTab] = useState(0)
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0)

  const handleTabChange = (index: number) => {
    setActiveTab(index)
    setOpenFaqIndex(0)
  }

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? -1 : index))
  }

  const activeCategory = faqCategories[activeTab]

  return (
    <section className="w-full bg-[#FAF8F4] py-10 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-10 lg:px-20">
        <span className="mb-2 flex justify-center text-center text-[13px] font-medium uppercase leading-5 tracking-[0.08em] text-brand-contrast sm:text-[16px]">
          Frequently Asked Questions
        </span>

        <h2 className="mx-auto mb-7 max-w-[840px] text-center text-[30px] leading-tight text-[#252525] tobia-medium sm:mb-12 sm:text-[56px] sm:tracking-tight lg:mb-16">
          Got questions? We have got you.
        </h2>

        {/* Responsive Layout */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-12">
          {/* Categories */}
          <div className="lg:w-[380px] lg:flex-shrink-0">
            {/* Mobile Categories */}
            <div className="lg:hidden">
              <div className="mb-4 border border-[#E8E2D6] bg-white/70 p-2 shadow-[0_12px_30px_rgba(37,37,37,0.06)] backdrop-blur-sm">
                <div className="grid grid-cols-1 gap-2 min-[430px]:grid-cols-3">
                  {faqCategories.map((cat, index) => {
                    const isActive = activeTab === index

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleTabChange(index)}
                        aria-pressed={isActive}
                        className={`group relative flex min-h-[56px] items-center justify-between overflow-hidden px-4 py-3 text-left transition-all duration-300 ${
                          isActive
                            ? 'bg-[#252525] text-white shadow-[0_10px_24px_rgba(37,37,37,0.18)]'
                            : 'bg-[#F7F6EA] text-[#252525] hover:bg-[#EFEADF]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[4px] transition-colors duration-300 ${
                              isActive ? 'bg-white/15' : 'bg-white'
                            }`}
                          >
                            <Image
                              src={
                                isActive
                                  ? '/images/white-star.svg'
                                  : '/images/red-star.svg'
                              }
                              alt=""
                              width={15}
                              height={15}
                            />
                          </span>

                          <span
                            className={`truncate text-[14px] font-medium leading-5 transition-colors duration-300 ${
                              isActive ? 'text-white' : 'text-[#252525]'
                            }`}
                          >
                            {cat.label}
                          </span>
                        </span>

                        <ChevronRight
                          size={16}
                          strokeWidth={1.8}
                          className={`ml-2 flex-shrink-0 transition-all duration-300 ${
                            isActive
                              ? 'translate-x-0 text-white opacity-100'
                              : 'text-[#252525]/40 opacity-70 group-hover:translate-x-0.5'
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Desktop Categories */}
            <div className="hidden flex-col gap-4 lg:flex">
              {faqCategories.map((cat, index) => {
                const isActive = activeTab === index

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleTabChange(index)}
                    aria-pressed={isActive}
                    className={`relative flex w-full items-center justify-between overflow-hidden p-5 text-left transition-all duration-500 ease-in-out ${
                      isActive
                        ? 'bg-[#252525] text-white'
                        : 'bg-[#F7F6EA] text-[#252525] hover:bg-[#E0DDD5]'
                    }`}
                  >
                    <span
                      className={`absolute inset-0 bg-[#252525] transition-opacity duration-500 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                      aria-hidden="true"
                    />

                    <span className="relative z-10 flex items-center gap-3">
                      <Image
                        src={
                          isActive
                            ? '/images/white-star.svg'
                            : '/images/red-star.svg'
                        }
                        alt=""
                        width={20}
                        height={20}
                      />

                      <span
                        className={`text-[20px] leading-8 tobia-normal transition-colors duration-300 ${
                          isActive ? 'text-white' : 'text-[#252525]'
                        }`}
                      >
                        {cat.label}
                      </span>
                    </span>

                    <ChevronRight
                      size={18}
                      strokeWidth={1.8}
                      className={`relative z-10 flex-shrink-0 transition-colors duration-300 ${
                        isActive ? 'text-white' : 'text-[#252525]'
                      }`}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="flex flex-1 flex-col gap-2.5 sm:gap-3 lg:pt-0">
            {activeCategory.faqs.map((faq, index) => (
              <FaqAccordionItem
                key={`${activeCategory.id}-${index}`}
                item={faq}
                isOpen={openFaqIndex === index}
                onToggle={() => toggleFaq(index)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}