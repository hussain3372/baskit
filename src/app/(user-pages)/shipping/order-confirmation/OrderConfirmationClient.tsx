'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatPrice, parsePriceValue } from '@/utils/cart'
import { loadOrderConfirmation, type StoredOrderConfirmation } from '../orderConfirmationStorage'

const formatDate = (iso?: string | null) => {
  if (!iso) return '—'

  try {
    return new Intl.DateTimeFormat('en-PK', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Karachi',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

const formatTime = (iso?: string | null) => {
  if (!iso) return '—'

  try {
    return new Intl.DateTimeFormat('en-PK', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Karachi',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

const formatDateTime = (iso: string) => {
  try {
    return new Intl.DateTimeFormat('en-PK', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Karachi',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export default function OrderConfirmationClient() {
  const router = useRouter()
  const [data, setData] = useState<StoredOrderConfirmation | null | undefined>(undefined)

  useEffect(() => {
    const parsed = loadOrderConfirmation()
    if (!parsed) {
      router.replace('/shipping')
      return
    }
    setData(parsed)
  }, [router])

  const summary = useMemo(() => {
    if (!data) return null
    const { placedOrder, paymentMethodFallback, submittedAt } = data
    const addr = placedOrder.address
    const orderId = placedOrder.order_number || placedOrder.id
    const placedAt = placedOrder.placed_at || submittedAt
    const receiver = addr?.full_name || placedOrder.buyer_first_name || '—'
    const phone = addr?.phone || placedOrder.buyer_phone || '—'
    const addressLine =
      [addr?.city, addr?.address_line_1].filter((s) => s && String(s).trim()).join(', ') ||
      addr?.address_line_1 ||
      '—'
    const payment = String(placedOrder.payment_method || paymentMethodFallback || 'COD')
    const total =
      placedOrder.total_amount != null && String(placedOrder.total_amount).trim() !== ''
        ? `PKR ${Math.floor(parsePriceValue(String(placedOrder.total_amount))).toLocaleString('en-PK')}`
        : '—'
    const deliveryLabel =
        addr?.delivery_type === 'SCHEDULED'
    ? `Scheduled — ${formatDate(addr.preferred_delivery_date)} at ${formatTime(addr.preferred_delivery_time)}`
    : 'Instant delivery (2–4 hours)'

    const products = placedOrder.products ?? []
    return {
      placedOrder,
      orderId,
      placedAt,
      receiver,
      phone,
      addressLine,
      payment,
      total,
      deliveryLabel,
      products,
    }
  }, [data])

  if (data === undefined) {
    return (
      <section className="mx-auto flex min-h-[50vh] w-full max-w-[1440px] items-center justify-center px-5 py-16">
        <p className="text-[15px] text-[#25252599]">Loading your order details…</p>
      </section>
    )
  }

  if (!data || !summary) return null

  const { orderId, placedAt, receiver, phone, addressLine, payment, total, deliveryLabel, products } = summary

  const asideNote =
    payment === 'COD'
      ? 'For COD, please have the exact amount ready at delivery. Questions? Use Help in the header.'
      : 'We will update you as your order moves through preparation and delivery. Questions? Use Help in the header.'

  return (
    <section className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-10 lg:px-20 lg:py-12">
      <div className="text-center">
        <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-[#D35565]">Order placed</p>
        <h1 className="tobia-normal mt-2 text-[28px] leading-tight text-[#252525] sm:text-[36px] lg:text-[40px]">
          Here are your order details
        </h1>
        <p className="mx-auto mt-3 max-w-[560px] text-[15px] leading-6 text-[#252525B3]">
          Thank you for your order. Keep your order ID handy; you can track delivery anytime from the link
          below.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-6">
          <div className="border border-[#F2EADA] bg-[#FFFEF2] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[12px] uppercase tracking-wider text-[#25252599]">Order ID</p>
                <p className="tobia-normal mt-1 text-[22px] text-[#252525]">{orderId}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[12px] uppercase tracking-wider text-[#25252599]">Confirmed</p>
                <p className="mt-1 text-[15px] text-[#252525]">{formatDateTime(placedAt)}</p>
              </div>
            </div>
          </div>

          <div className="border border-[#25252514] bg-white p-5 sm:p-6">
            <h2 className="tobia-normal text-[20px] text-[#252525]">Contact & delivery</h2>
            <dl className="mt-4 grid gap-3 text-[14px] sm:grid-cols-2">
              <div>
                <dt className="text-[#25252599]">Name</dt>
                <dd className="mt-0.5 text-[#252525]">{receiver}</dd>
              </div>
              <div>
                <dt className="text-[#25252599]">Phone</dt>
                <dd className="mt-0.5 text-[#252525]">{phone}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#25252599]">Delivery address</dt>
                <dd className="mt-0.5 text-[#252525]">{addressLine}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#25252599]">Delivery option</dt>
                <dd className="mt-0.5 text-[#252525]">{deliveryLabel}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#25252599]">Payment method</dt>
                <dd className="mt-0.5 text-[#252525]">{payment}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-[#25252514] bg-white p-5 sm:p-6">
            <h2 className="tobia-normal text-[20px] text-[#252525]">Your order</h2>
            {products.length > 0 ? (
              <div className="mt-6 border-t border-[#25252514] pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[15px] font-medium text-[#252525]">Line items</h3>
                  <span className="text-[14px] text-[#25252599]">
                    {products.reduce((n, p) => n + (p.quantity || 0), 0)} items
                  </span>
                </div>
                <ul className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
                  {products.map((p, index) => (
                    <li
                      key={`${p.product_id}-${index}`}
                      className="flex items-start justify-between gap-3 text-[13px]"
                    >
                      <span className="text-[#252525CC]">{p.product_name}</span>
                      <span className="shrink-0 text-[#252525]">
                        ×{String(p.quantity).padStart(2, '0')}
                        {p.total_amount
                          ? ` · PKR ${Math.floor(parsePriceValue(String(p.total_amount))).toLocaleString('en-PK')}`
                          : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-4 text-[14px] leading-6 text-[#25252599]">
                Line-item breakdown will appear here when provided by your confirmation. You can still track
                the order with your order ID.
              </p>
            )}
          </div>
        </div>

        <aside className="border border-[#F2EADA] bg-white p-5 shadow-[0_0_0_1px_rgba(37,37,37,0.02)] sm:p-6 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-sm bg-[#F7F1E7]">
            <Image
              src="/images/order-placed.png"
              alt=""
              width={900}
              height={560}
              className="h-[160px] w-full object-cover object-center"
              priority
            />
          </div>

          <div className="mt-6 rounded-sm bg-[#FAEFEF] px-4 py-3 text-[13px] leading-5 text-[#252525CC]">
            <span className="inline-flex gap-2">
              <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 6.75h.01M10 9v4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {asideNote}
            </span>
          </div>

          <div className="mt-6 border-t border-[#25252514] pt-6">
            <p className="text-[12px] uppercase tracking-wider text-[#25252599]">Total payment</p>
            <p className="tobia-normal mt-1 text-[32px] leading-none text-[#252525]">{total}</p>
            <p className="mt-2 text-[12px] leading-5 text-[#25252599]">
              Includes your basket total and delivery where applicable. Payment is charged per your selected
              method.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/product"
              className="inline-flex w-full items-center justify-center border border-[#252525] bg-transparent px-5 py-3 text-sm font-medium text-[#252525] transition hover:bg-[#f5f0e8]"
            >
              Continue Shopping
            </Link>
            <Link
              href="/track-order"
              className="inline-flex w-full items-center justify-center border border-transparent bg-[#252525] px-5 py-3 text-sm font-medium text-[#FFFEF2] transition hover:opacity-90"
            >
              Track Order
            </Link>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="w-full text-center text-[14px] text-[#25252599] underline underline-offset-2 transition hover:text-[#252525]"
            >
              Back to Home
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
