'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { loadStoredQuoteRequest, type StoredCustomBasketQuoteRequest } from '../quotePayload'

const formatPrice = (amount: number) =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(amount)

const formatDateTime = (iso: string) => {
  try {
    return new Intl.DateTimeFormat('en-PK', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export default function QuoteConfirmationClient() {
  const router = useRouter()
  const [data, setData] = useState<StoredCustomBasketQuoteRequest | null | undefined>(undefined)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const parsed = loadStoredQuoteRequest()
    if (!parsed) {
      router.replace('/basket-customization')
      return
    }
    setData(parsed)
  }, [router])

  const estimateTotal = useMemo(() => {
    if (!data?.quoteSummary?.items?.length) return 0
    return data.quoteSummary.items.reduce((sum, item) => sum + (item.subtotal || 0), 0)
  }, [data])

  if (data === undefined) {
    return (
      <section className="mx-auto flex min-h-[50vh] w-full max-w-[1440px] items-center justify-center px-5 py-16">
        <p className="text-[15px] text-[#25252599]">Loading your quote details…</p>
      </section>
    )
  }

  if (!data) return null

  const { form, quoteSummary, referenceId, submittedAt } = data
  const fullName =
    [form.firstName, form.lastName].map((s) => s.trim()).filter(Boolean).join(' ') || '—'
  const deliveryLabel =
    form.deliveryType === 'scheduled'
      ? `Scheduled — ${form.deliveryDate || '—'} at ${form.deliveryTime || '—'}`
      : 'Instant delivery (2–4 hours)'

  return (
    <section className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-10 lg:px-20 lg:py-12">
      <div className="text-center">
        <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-[#D35565]">Quote request created</p>
        <h1 className="tobia-normal mt-1 sm:mt-2 text-[24px] leading-tight text-[#252525] sm:text-[36px] lg:text-[40px]">
          Here are your request details
        </h1>
        <p className="mx-auto mt-2 sm:mt-3 max-w-[560px] text-[14px] sm:text-[15px] leading-5 sm:leading-6 text-[#252525B3]">
          We received your custom basket request. The amount below is an estimate from your selected items; our vendor
          will confirm the final quotation on WhatsApp.
        </p>
      </div>

      <div className="mt-6 sm:mt-10 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-6">
          <div className="border border-[#F2EADA] bg-[#FFFEF2] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[12px] uppercase tracking-wider text-[#25252599]">Reference</p>
                <p className="tobia-normal mt-1 text-[18px] sm:text-[22px] text-[#252525]">{referenceId}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[12px] uppercase tracking-wider text-[#25252599]">Submitted</p>
                <p className="mt-1 text-[14px] sm:text-[15px] text-[#252525]">{formatDateTime(submittedAt)}</p>
              </div>
            </div>
          </div>

          <div className="border border-[#25252514] bg-white p-5 sm:p-6">
            <h2 className="tobia-normal text-[20px] text-[#252525]">Contact & delivery</h2>
            <dl className="mt-4 grid gap-3 text-[14px] sm:grid-cols-2">
              <div>
                <dt className="text-[#25252599]">Name</dt>
                <dd className="mt-0.5 text-[#252525]">{fullName}</dd>
              </div>
              <div>
                <dt className="text-[#25252599]">Phone</dt>
                <dd className="mt-0.5 text-[#252525]">{form.phone || '—'}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#25252599]">Email</dt>
                <dd className="mt-0.5 text-[#252525]">{form.email || '—'}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#25252599]">Delivery address</dt>
                <dd className="mt-0.5 text-[#252525]">{data.address_line_1 || '—'}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#25252599]">Delivery option</dt>
                <dd className="mt-0.5 text-[#252525]">{deliveryLabel}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-[#25252514] bg-white p-5 sm:p-6">
            <h2 className="tobia-normal text-[20px] text-[#252525]">Your basket</h2>
            <div className="mt-4 space-y-2 text-[14px]">
              <div className="flex justify-between gap-4 border-b border-[#2525250D] pb-2">
                <span className="text-[#25252599]">Shape</span>
                <span className="text-right text-[#252525]">{quoteSummary.basketContainer || '—'}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#2525250D] pb-2">
                <span className="text-[#25252599]">Type</span>
                <span className="text-right text-[#252525]">{quoteSummary.basketType || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#25252599]">Style</span>
                <span className="text-right text-[#252525]">{quoteSummary.basketWrap || '—'}</span>
              </div>
            </div>

            <div className="mt-6 border-t border-[#25252514] pt-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[15px] font-medium text-[#252525]">Line items</h3>
                <span className="text-[14px] text-[#25252599]">{quoteSummary.totalSelectedQty} items</span>
              </div>
              <ul className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
                {quoteSummary.items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 text-[13px]">
                    <span className="text-[#252525CC]">{item.name}</span>
                    <span className="shrink-0 text-[#252525]">
                      ×{String(item.qty).padStart(2, '0')} · {formatPrice(item.subtotal || 0)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside className="border border-[#F2EADA] bg-white p-5 shadow-[0_0_0_1px_rgba(37,37,37,0.02)] sm:p-6 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-sm bg-[#F7F1E7]">
            <Image
              src="/images/basket-summary.png"
              alt=""
              width={900}
              height={560}
              className="h-[160px] w-full object-cover object-center"
            />
          </div>

          <div className="mt-6 rounded-sm bg-[#FAEFEF] px-4 py-3 text-[13px] leading-5 text-[#252525CC]">
            <span className="inline-flex gap-2">
              <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 6.75h.01M10 9v4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Final price may differ after vendor review. We will contact you on WhatsApp.
            </span>
          </div>

          <div className="mt-6 border-t border-[#25252514] pt-6">
            <p className="text-[12px] uppercase tracking-wider text-[#25252599]">Estimated total</p>
            <p className="tobia-normal mt-1 text-[32px] leading-none text-[#252525]">{formatPrice(estimateTotal)}</p>
            <p className="mt-2 text-[12px] leading-5 text-[#25252599]">
              Sum of selected catalog item prices. Taxes or delivery fees may apply in the final quote.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/gift-hampers"
              className="inline-flex w-full items-center justify-center border border-[#252525] bg-transparent px-5 py-3 text-sm font-medium text-[#252525] transition hover:bg-[#f5f0e8]"
            >
              Continue shopping
            </Link>
            <Link
              href="/track-order"
              className="inline-flex w-full items-center justify-center border border-transparent bg-[#252525] px-5 py-3 text-sm font-medium text-[#FFFEF2] transition hover:opacity-90"
            >
              Track request
            </Link>
            <button
              type="button"
              onClick={() => router.push('/basket-customization')}
              className="w-full text-center text-[14px] text-[#25252599] underline underline-offset-2 transition hover:text-[#252525]"
            >
              Start another custom basket
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
