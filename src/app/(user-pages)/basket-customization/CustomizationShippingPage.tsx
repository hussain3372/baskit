'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/button/Button'
import type { ShippingForm } from '../shipping/types'
import ContactSection from '../shipping/ContactSection'
import DeliverySection from '../shipping/DeliverySection'
import { persistQuoteRequest, type StoredCustomBasketQuoteRequest } from './quotePayload'
import { OrderApi } from '@/api/order'
import type { PlaceOrderPayload, OrderAddress, OrderItem } from '@/api/order/types'

type SummaryItem = {
  id: string
  name: string
  qty: number
  subtotal: number
}

type QuoteShippingSummary = {
  basketTypeId: string
  basketContainerId: string
  basketContainer: string
  basketSubTypeId: string
  basketType: string
  basketSizeId: string
  basketSizeCode: string
  basketSize: string
  basketWrapId: string
  basketWrap: string
  items: SummaryItem[]
  totalSelectedQty: number
}

type Props = {
  summary: QuoteShippingSummary | null
  onBack: () => void
}

const initialForm: ShippingForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  country: 'Pakistan',
  city: 'Lahore',
  area: '',
  address: '',
  postalCode: '5400',
  deliveryType: 'instant',
  deliveryDate: '',
  deliveryTime: '',
  paymentMethod: 'COD',
  cardNumber: '',
  cardholderName: '',
  expiryDate: '',
  cvc: '',
  discountCode: '',
  billingSame: false,
}

const formatPrice = (amount: number) =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(amount)

function makeQuoteReferenceId() {
  const t = Date.now().toString(36).toUpperCase()
  const r = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `BKQ-${t}-${r}`
}

export default function CustomizationShippingPage({ summary, onBack }: Props) {
  const router = useRouter()
  const [form, setForm] = useState<ShippingForm>(initialForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const lahoreAreas = useMemo(
    () => [
      'DHA Phase 1',
      'DHA Phase 2',
      'DHA Phase 3',
      'DHA Phase 4',
      'DHA Phase 5',
      'DHA Phase 6',
      'Gulberg 1',
      'Gulberg 2',
      'Gulberg 3',
      'Gulberg 4',
      'Model Town',
      'Bahria Town',
      'Johar Town',
      'Askari',
      'Clifton',
      'Cantonment',
    ],
    []
  )

  useEffect(() => {
    if (typeof window === 'undefined' || !summary) return
    sessionStorage.setItem(
      'customBasketQuoteSummary',
      JSON.stringify({
        ...summary,
        selectedAt: new Date().toISOString(),
      })
    )
  }, [summary])

  const setField = <K extends keyof ShippingForm>(key: K, value: ShippingForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))

    setErrors((prev) => {
      if (!prev[key]) return prev
      const nextErrors = { ...prev }
      delete nextErrors[key]
      return nextErrors
    })
  }

  const validate = () => {
    const nextErrors: Record<string, string> = {}

    if (!form.firstName.trim()) nextErrors.firstName = 'Required'
    // if (!form.lastName.trim()) nextErrors.lastName = 'Required'
    if (!form.email.trim()) nextErrors.email = 'Required'
    if (!form.phone.trim()) nextErrors.phone = 'Required'
    // if (!form.city.trim()) nextErrors.city = 'Required'
    // if (!form.area.trim()) nextErrors.area = 'Required'
    if (!form.address.trim()) nextErrors.address = 'Required'
    if (form.deliveryType === 'scheduled' && !form.deliveryDate.trim()) {
      nextErrors.deliveryDate = 'Required'
    }
    if (form.deliveryType === 'scheduled' && !form.deliveryTime.trim()) {
      nextErrors.deliveryTime = 'Required'
    }
    // if (!form.agreeTerms) nextErrors.agreeTerms = 'Required'
    if (!summary || summary.items.length === 0) nextErrors.summary = 'Missing basket summary'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate() || !summary) return

    setIsSubmitting(true)
    try {
      const orderApi = new OrderApi()

      // 1. Prepare Addresses
      const shippingAddress: OrderAddress = {
        type: 'RECIPIENT',
        full_name: `${form.firstName} ${form.lastName}`.trim(),
        phone: form.phone,
        address_line_1: form.address,
        city: form.city,
        area: form.area,
        postal_code: form.postalCode || '5400',
        country: form.country || 'Pakistan',
        delivery_type: form.deliveryType === 'scheduled' ? 'SCHEDULED' : 'INSTANT',
        preferred_delivery_date: form.deliveryType === 'scheduled' ? form.deliveryDate : null,
        preferred_delivery_time: form.deliveryType === 'scheduled'
          ? (() => {
            // Convert "09 AM - 10 AM" to "09:00"
            const slot = form.deliveryTime || '';
            const match = slot.match(/^(\d{2})\s*(AM|PM)/i);
            if (match) {
              let hours = parseInt(match[1], 10);
              const ampm = match[2].toUpperCase();
              if (ampm === 'PM' && hours < 12) hours += 12;
              if (ampm === 'AM' && hours === 12) hours = 0;
              return `${String(hours).padStart(2, '0')}:00`;
            }
            return null;
          })()
          : null,
      }

      // 2. Prepare Items
      const orderItem: OrderItem = {
        type: 'custom',
        product_type_id: summary.basketTypeId,
        product_style_id: summary.basketWrapId,
        product_container_id: summary.basketContainerId,
        size_code: summary.basketSizeCode,
        quantity: 1,
        selected_catalog_items: summary.items.map(item => ({
          catalog_item_id: item.id,
          quantity: item.qty
        }))
      }

      // 3. Prepare Final Payload
      const payload: PlaceOrderPayload = {
        type: 'custom',
        payment_method: 'COD', // Default to COD for quote requests
        currency: 'PKR',
        buyer_first_name: form.firstName,
        buyer_phone: form.phone,
        buyer_email: form.email,
        addresses: [shippingAddress],
        items: [orderItem],
      }

      const response = await orderApi.placeOrder(payload)

      if (response.success) {
        // Persist for confirmation page (legacy support)
        const referenceId = (response.data as any)?.order_number || makeQuoteReferenceId()
        const submittedAt = new Date().toISOString()
        const address_line_1 = [form.area?.trim(), form.address.trim()].filter(Boolean).join(', ')

        const storePayload: StoredCustomBasketQuoteRequest = {
          referenceId,
          submittedAt,
          form,
          quoteSummary: {
            ...summary,
            items: summary.items.map(i => ({ ...i, subtotal: i.subtotal }))
          },
          address_line_1,
          address_line_2: '',
          country: 'Pakistan',
          postal_code: '5400',
        }
        persistQuoteRequest(storePayload)

        router.push('/basket-customization/quote-confirmation')
      } else {
        alert('Failed to place order: ' + (response.message || 'Unknown error'))
      }
    } catch (error: any) {
      console.error('Order submission error:', error)
      alert('An error occurred while submitting your quote request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const totalAmount = summary?.items.reduce((sum, item) => sum + item.subtotal, 0) || 0

  return (
    <section className="mx-auto w-full max-w-[1440px] px-5 py-6 sm:px-10 lg:px-20">
      {/* <div className="text-center">
        <h2 className="text-[24px] sm:text-[30px] tobia-normal text-[#111111] sm:mb-10">
          Get Your Quote
        </h2>
        <p className="mt-1 text-[14px] leading-5 text-[#252525B3]">Step 05 of 05</p>
      </div> */}

      <div className="sm:mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div>
          <ContactSection form={form} errors={errors} setField={setField} />

          <section className="mt-8">
            {/* <h2 className="text-[24px] leading-8 font-normal text-[#252525]">Address</h2> */}

            <DeliverySection
              form={form}
              errors={errors}
              setField={setField}
              isCustomerAuthorized={false}
              savedAddresses={[]}
              isAddressDropdownOpen={false}
              setIsAddressDropdownOpen={() => undefined}
              selectedAddressId={null}
              isLoadingAddressBook={false}
              isAddingAddress={false}
              setIsAddingAddress={() => undefined}
              newAddressInput=""
              setNewAddressInput={() => undefined}
              isSavingNewAddress={false}
              addressDropdownError=""
              applySelectedAddress={() => undefined}
              saveAddressFromInput={async () => undefined}
              saveEditedAddress={async () => undefined}
              isAreaDropdownOpen={false}
              setIsAreaDropdownOpen={() => undefined}
              lahoreAreas={lahoreAreas}
              billingSame={form.billingSame}
              onBillingSameChange={(value) => setField('billingSame', value)}
            />
          </section>

          {errors.summary && (
            <p className="mt-3 text-[12px] text-[#D35565]">{errors.summary}</p>
          )}
        </div>

        <aside className="border border-[#F2EADA] bg-white p-4 shadow-[0_0_0_1px_rgba(37,37,37,0.02)] sm:p-5">
          <h2 className="tobia-medium text-[22px] sm:text-[24px] leading-7 text-[#252525]">Order summary</h2>

          <div className="mt-5 overflow-hidden bg-[#F7F1E7]">
            <Image
              src="/images/basket-product.png"
              alt="Basket summary"
              width={900}
              height={560}
              className="h-[204px] w-full object-cover object-center"
            />
          </div>

          <div className="mt-5 space-y-3 text-[16px] leading-5 text-[#252525]">
            <div className="flex items-center justify-between">
              <span className="text-[#25252599]">Basket shape</span>
              <span>{summary?.basketContainer || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#25252599]">Basket Size</span>
              <span>{summary?.basketSize || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#25252599]">Basket type</span>
              <span>{summary?.basketType || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#25252599]">Basket style</span>
              <span>{summary?.basketWrap || '-'}</span>
            </div>
          </div>

          <div className="mt-5 border-t border-[#25252514] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="tobia-medium text-[20px] leading-6 text-[#252525]">Basket Items</h3>
              <span className="text-[18px] leading-6 text-[#252525]">
                {summary?.totalSelectedQty || 0} items
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {summary?.items.length ? (
                summary.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-[16px] leading-5 text-[#25252599]">
                    <span>{item.name}</span>
                    <span className="text-[#252525]">x{String(item.qty).padStart(2, '0')}</span>
                  </div>
                ))
              ) : (
                <p className="text-[14px] text-[#25252599]">No items selected.</p>
              )}
            </div>
          </div>

          <div className="mt-5 rounded-sm bg-[#FAEFEF] px-4 py-3 text-[13px] sm:text-[16px] leading-5 text-[#252525CC]">
            <span className="inline-flex items-center gap-2">
              <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 6.75h.01M10 9v4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Final quotation will be sent to your phone number after our vendor review your request.
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 font-normal gap-3 sm:grid-cols-2">
            <Button variant="outline" onClick={onBack} className="w-full">
              Go Back
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={isSubmitting || !summary || summary.items.length === 0}
              className="w-full"
            >
              {isSubmitting ? 'Submitting...' : 'Get my Quote'}
            </Button>
          </div>

          <div className="mt-4 text-right text-[13px] text-[#25252599]">
            Estimated total: {formatPrice(totalAmount)}
          </div>
        </aside>
      </div>
    </section>
  )
}