'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { useCart } from '@/hooks/useCart'
import { OrderApi } from '@/api/order'
import { addressApi } from '@/api/addresses'
import type {
  PaymentMethod,
  PlaceOrderData,
  PlaceOrderPayload,
  PlaceOrderResponse,
} from '@/api/order/types'
import {
  clearGreetingDraft,
  readGreetingDraft,
  type GreetingCardDraft,
} from '@/utils/orderDraft'
import { ApiError, ValidationError } from '@/api/core/errors'
import CheckoutBreadcrumbs from './CheckoutBreadcrumbs'
import ContactSection from './ContactSection'
import DeliverySection from './DeliverySection'
import PaymentSection from './PaymentSection'
import OrderSummary from './OrderSummary'
import { persistOrderConfirmation } from './orderConfirmationStorage'
import type { SavedAddress, ShippingForm } from './types'

const DELIVERY_CHARGE = 250

const extractOrderErrorMessage = (error: unknown) => {
  if (error instanceof ValidationError) {
    const firstFieldError = Object.values(error.errors || {}).find(
      (messages) => Array.isArray(messages) && messages.length > 0
    )?.[0]
    return firstFieldError || error.message || error.getUserMessage()
  }

  if (error instanceof ApiError) {
    const detailedMessage =
      typeof error.details === 'string'
        ? error.details
        : typeof error.details?.message === 'string'
          ? error.details.message
          : ''

    return detailedMessage || error.message || error.getUserMessage()
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Failed to place order. Please try again.'
}

const initialForm: ShippingForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  country: 'Pakistan',
  city: 'Lahore',
  area: 'Lahore',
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

const normalizeSavedAddresses = (response: any): SavedAddress[] => {
  const raw = response?.data?.data || response?.data || response || []
  const addressList = Array.isArray(raw) ? raw : []

  return addressList.map((addr: any, index: number) => {
    const addressLine1 = addr?.address_line_1 || ''
    const addressLine2 = addr?.address_line_2 || ''
    const city = addr?.city || ''
    const state = addr?.state || ''
    const postalCode = addr?.postal_code || ''
    const country = addr?.country || ''

    const locationLine = [city, state, country].filter(Boolean).join(', ')
    const fullAddress = [
      [addressLine1, addressLine2].filter(Boolean).join(', '),
      [locationLine, postalCode].filter(Boolean).join(' - '),
    ]
      .filter(Boolean)
      .join(' | ')

    return {
      id: addr?.id ?? `address-${index}`,
      title: addr?.title || addressLine1 || `Address ${String(index + 1).padStart(2, '0')}`,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      fullAddress,
    }
  })
}


const ShippingPage = () => {
  const router = useRouter()
  const orderApi = useMemo(() => new OrderApi(), [])
  const { items, subtotal, totalItems, clearCart } = useCart()
  const checkoutBreadcrumbLabel =
    items.length === 1
      ? items[0]?.customization?.bouquetTypeId
        ? 'Bouquet'
        : 'Baskit'
      : null

  const [form, setForm] = useState<ShippingForm>(initialForm)
  const [greetingDraftByLineId] = useState<Record<string, GreetingCardDraft>>(() =>
    readGreetingDraft()
  )
  const skipEmptyCartRedirectRef = useRef(false)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isCustomerAuthorized, setIsCustomerAuthorized] = useState(false)
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([])
  const [isAddressDropdownOpen, setIsAddressDropdownOpen] = useState(false)
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [isLoadingAddressBook, setIsLoadingAddressBook] = useState(false)
  const [isAddingAddress, setIsAddingAddress] = useState(false)
  const [newAddressInput, setNewAddressInput] = useState('')
  const [isSavingNewAddress, setIsSavingNewAddress] = useState(false)
  const [addressDropdownError, setAddressDropdownError] = useState('')
  const [isAreaDropdownOpen, setIsAreaDropdownOpen] = useState(false)

  const lahoreAreas = [
    'DHA Phase 1',
    'DHA Phase 2',
    'DHA Phase 3',
    'DHA Phase 4',
    'DHA Phase 5',
    'DHA Phase 6',
    'Gulberg',
    'Gulberg 2',
    'Gulberg 3',
    'Gulberg 4',
    'Model Town',
    'Bahria Town',
    'Johar Town',
    'Askari',
    'Clifton',
    'Cantonment',
  ]

  const orderTotal = useMemo(() => subtotal + DELIVERY_CHARGE, [subtotal])

  const setField = <K extends keyof ShippingForm>(key: K, value: ShippingForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))

    // Real-time validation clearing
    if (errors[key]) {
      const updatedErrors = { ...errors }
      delete updatedErrors[key]
      setErrors(updatedErrors)
    }
  }

  const fetchSavedAddresses = async () => {
    try {
      setAddressDropdownError('')
      setIsLoadingAddressBook(true)
      const response = await addressApi.getAddresses()
      const mapped = normalizeSavedAddresses(response)
      setSavedAddresses(mapped)
      return mapped
    } catch {
      setAddressDropdownError('Failed to fetch saved addresses.')
      return []
    } finally {
      setIsLoadingAddressBook(false)
    }
  }

  const applySelectedAddress = (address: SavedAddress) => {
    setSelectedAddressId(String(address.id))
    setField('address', address.addressLine1 || address.fullAddress)
    if (address.city) setField('city', address.city)
    if (address.country) setField('country', address.country)
    if (address.postalCode) setField('postalCode', address.postalCode)
    setIsAddressDropdownOpen(false)
    setIsAddingAddress(false)
    setNewAddressInput('')
  }

  const saveAddressFromInput = async () => {
    const manualAddress = newAddressInput.trim()
    if (!manualAddress || isSavingNewAddress) return

    try {
      setAddressDropdownError('')
      setIsSavingNewAddress(true)

      const payload = {
        city: form.city.trim() || 'Unknown',
        state: form.city.trim() || 'Unknown',
        postal_code: form.postalCode.trim() || '00000',
        country: form.country.trim() || 'Pakistan',
        address_line_1: manualAddress,
        address_line_2: '',
      }

      await addressApi.createAddress(payload)
      const updatedAddresses = await fetchSavedAddresses()
      const exactMatch = updatedAddresses.find((addr) => addr.addressLine1 === manualAddress)

      if (exactMatch) {
        applySelectedAddress(exactMatch)
      } else {
        setField('address', manualAddress)
        setIsAddingAddress(false)
        setNewAddressInput('')
      }
    } catch {
      setAddressDropdownError('Failed to save the new address.')
    } finally {
      setIsSavingNewAddress(false)
    }
  }
  const saveEditedAddress = async (id: string, updatedAddress: string) => {
    try {
      const payload = {
        city: form.city.trim() || 'Unknown',
        state: form.city.trim() || 'Unknown',
        postal_code: form.postalCode.trim() || '00000',
        country: form.country.trim() || 'Pakistan',
        address_line_1: updatedAddress,
        address_line_2: '',
      }
      await addressApi.updateAddress(id, payload)
      const updatedAddresses = await fetchSavedAddresses()
      const updated = updatedAddresses.find((addr) => String(addr.id) === String(id))
      if (updated) applySelectedAddress(updated)
    } catch {
      setAddressDropdownError('Failed to update address.')
    }
  }


  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    const role = (localStorage.getItem('role') || '').toUpperCase()
    const canUseAddressDropdown = Boolean(token) && role === 'CUSTOMER'

    setIsCustomerAuthorized(canUseAddressDropdown)

    if (canUseAddressDropdown) {
      void fetchSavedAddresses()
    }
  }, [])

  const getCustomizedProductTypeId = (item: (typeof items)[number]) => {
    return item.customization?.bouquetTypeId || item.customization?.productTypeId || ''
  }

  const isCustomizedItem = (item: (typeof items)[number]) => {
    const customization = item.customization
    return Boolean(
      getCustomizedProductTypeId(item) &&
      customization?.productStyleId &&
      customization?.sizeCode
    )
  }

  const isBasketCustomizedItem = (item: (typeof items)[number]) => {
    const customization = item.customization
    return Boolean(isCustomizedItem(item) && !customization?.bouquetTypeId)
  }

  const isPredefinedItem = (item: (typeof items)[number]) => {
    const customization = item.customization
    return Boolean(getPredefinedProductId(item))
  }

  const getPredefinedProductId = (item: (typeof items)[number]) => {
    const customizationProductId = item.customization?.productId?.trim()
    if (customizationProductId) return customizationProductId

    return item.id.split('__')[0]
  }

  const validate = () => {
    const nextErrors: Record<string, string> = {}

    if (!form.firstName.trim()) nextErrors.firstName = 'Required'
    // if (!form.lastName.trim()) nextErrors.lastName = 'Required'
    if (!form.email.trim()) nextErrors.email = 'Required'
    if (!form.phone.trim()) nextErrors.phone = 'Required'
    // if (!form.city) nextErrors.city = 'Required'
    // if (!form.area) nextErrors.area = 'Required'
    if (!form.address.trim()) nextErrors.address = 'Required'
    if (form.deliveryType === 'scheduled' && !form.deliveryDate.trim()) {
      nextErrors.deliveryDate = 'Required'
    }
    if (form.deliveryType === 'scheduled' && !form.deliveryTime.trim()) {
      nextErrors.deliveryTime = 'Required'
    }
    if (form.deliveryType === 'scheduled' && form.deliveryDate && form.deliveryDate < new Date().toISOString().split('T')[0]) {
      nextErrors.deliveryDate = 'Please select a future delivery date.'
    }
    const hasCustomizedItems = items.some((item) => isCustomizedItem(item))
    const hasPredefinedItems = items.some(
      (item) => !isCustomizedItem(item) && isPredefinedItem(item)
    )

    if (hasCustomizedItems && hasPredefinedItems) {
      nextErrors.mixedCart = 'Customized and predefined products cannot be ordered together.'
    }

    items.forEach((item) => {
      const greeting = greetingDraftByLineId[item.id]
      const isCustomized = isCustomizedItem(item)

      if (isCustomized) {
        const selectedCatalogItems = item.customization?.selectedCatalogItems || []
        const productTypeId = getCustomizedProductTypeId(item)

        if (!productTypeId) {
          nextErrors[`item-type-${item.id}`] = `Missing product type for ${item.name}`
        }

        if (!item.customization?.productStyleId) {
          nextErrors[`item-style-${item.id}`] = `Missing product style for ${item.name}`
        }

        if (!item.customization?.sizeCode) {
          nextErrors[`item-size-code-${item.id}`] = `Missing selected size for ${item.name}`
        }

        if (selectedCatalogItems.length === 0) {
          nextErrors[`item-catalog-${item.id}`] = `No selected catalog items for ${item.name}`
        }

        selectedCatalogItems.forEach((catalogItem, index) => {
          if (!catalogItem.catalogItemId) {
            nextErrors[`item-catalog-id-${item.id}-${index}`] =
              `Missing catalog item in ${item.name}`
          }

          if (!Number.isFinite(catalogItem.quantity) || catalogItem.quantity <= 0) {
            nextErrors[`item-catalog-qty-${item.id}-${index}`] =
              `Invalid catalog item quantity in ${item.name}`
          }
        })
      } else {
        const productId = getPredefinedProductId(item)
        const productSizeId = item.customization?.productSizeId

        if (!productId) {
          nextErrors[`item-product-${item.id}`] = 'Missing product id'
        }

        if (!productSizeId) {
          nextErrors[`item-size-${item.id}`] = `Missing selected size for ${item.name}`
        }
      }

      if (greeting?.enabled === true) {
        if (!greeting.type.trim()) {
          nextErrors[`item-greeting-type-${item.id}`] =
            `Greeting type is required for ${item.name}`
        }
        if (!greeting.to.trim()) {
          nextErrors[`item-greeting-to-${item.id}`] =
            `Greeting recipient is required for ${item.name}`
        }
        if (!greeting.from.trim()) {
          nextErrors[`item-greeting-from-${item.id}`] =
            `Greeting sender is required for ${item.name}`
        }
      }
    })

    console.log('nextErrors:', nextErrors)
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const GUEST_ORDER_IDS_KEY = 'guest_order_ids'

  const getGuestOrderIds = (): string[] => {
    if (typeof window === 'undefined') return []

    try {
      const stored = localStorage.getItem(GUEST_ORDER_IDS_KEY)
      if (!stored) return []

      const parsed = JSON.parse(stored)
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch (error) {
      console.error('Failed to parse guest order ids:', error)
      return []
    }
  }

  const setGuestOrderIds = (ids: string[]) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(GUEST_ORDER_IDS_KEY, JSON.stringify(ids))
  }

  const addGuestOrderId = (orderId: string | number) => {
    const normalizedId = String(orderId)
    const currentIds = getGuestOrderIds()

    if (!currentIds.includes(normalizedId)) {
      setGuestOrderIds([normalizedId, ...currentIds])
    }
  }

  useEffect(() => {
    if (skipEmptyCartRedirectRef.current) return
    const t = setTimeout(() => {
      if (items.length === 0) router.replace('/product')
    }, 100)
    return () => clearTimeout(t)
  }, [items, router])

  const handleBillingSameChange = (value: boolean) => {
    setField('billingSame', value)
  }
  const handlePlaceOrder = async () => {
    if (items.length === 0) return
    const isValid = validate()
    console.log('isValid:', isValid)
    console.log('errors after validate:', errors)
    if (!isValid) return

    const fullNameValue = `${form.firstName} ${form.lastName}`.trim()
    const buyerDisplayName = fullNameValue
    const preferredDate = form.deliveryType === 'scheduled' ? form.deliveryDate : null
    // const preferredTime = form.deliveryType === 'scheduled' ? form.deliveryTime : null
    const preferredTime = form.deliveryType === 'scheduled'
      ? convertTimeSlotTo24Hr(form.deliveryTime)
      : null
    const deliveryTypeValue = form.deliveryType === 'scheduled' ? 'SCHEDULED' : 'INSTANT'

    const hasCustomizedItems = items.some((item) => isCustomizedItem(item))
    const orderType = hasCustomizedItems ? 'custom' : 'pre-defined'

    const payload: PlaceOrderPayload = {
      type: orderType,
      payment_method: form.paymentMethod,
      currency: 'PKR',
      buyer_first_name: buyerDisplayName,
      buyer_phone: form.phone.trim(),
      buyer_email: form.email.trim(),
      discount_code: form.discountCode.trim() || undefined,
      addresses: [
        {
          type: 'RECIPIENT',
          delivery_type: deliveryTypeValue,
          full_name: fullNameValue,
          phone: form.phone.trim(),
          address_line_1: `${form.area}, ${form.address.trim()}`,
          city: form.city,
          postal_code: '5400',
          country: form.country,
          preferred_delivery_date: preferredDate,
          preferred_delivery_time: preferredTime,
        },
      ],
      items: items.map((item) => {
        const greeting = greetingDraftByLineId[item.id]
        const isCustomized = isCustomizedItem(item)
        const isBasketCustomized = isBasketCustomizedItem(item)

        const selectedColors = {
          ribbon: item.customization?.ribbonColor || undefined,
          net: item.customization?.netColor || undefined,
          product_color: item.customization?.productColor || undefined,
          decorative: item.customization?.decorativeColor || undefined,
        }

        const hasSelectedColors = Boolean(
          selectedColors.ribbon ||
          selectedColors.net ||
          selectedColors.product_color ||
          selectedColors.decorative
        )

        if (isCustomized) {
          const availableStyling = isBasketCustomized
            ? {
              product_cover:
                item.customization?.productCover ||
                item.customization?.basketCover ||
                undefined,
              product_ribbon:
                item.customization?.productRibbon ||
                item.customization?.ribbonStyle ||
                undefined,
              product_fillers:
                item.customization?.productFillers ||
                item.customization?.decorativeFiller ||
                undefined,
              product_item_type: item.customization?.productItemType || undefined,
            }
            : undefined

          const hasAvailableStyling = Boolean(
            availableStyling?.product_cover ||
            availableStyling?.product_ribbon ||
            availableStyling?.product_fillers ||
            availableStyling?.product_item_type
          )

          const selectedFillers =
            item.customization?.selectedFillers && item.customization.selectedFillers.length > 0
              ? item.customization.selectedFillers
              : isBasketCustomized && item.customization?.decorativeFiller
                ? [item.customization.decorativeFiller]
                : []

          return {
            product_type_id: getCustomizedProductTypeId(item),
            product_style_id: item.customization?.productStyleId || '',
            product_container_id: item.customization?.basketContainerId || undefined,
            size_code: item.customization?.sizeCode || '',
            quantity: item.quantity,
            selected_colors: hasSelectedColors ? selectedColors : undefined,
            available_styling: hasAvailableStyling ? availableStyling : undefined,
            selected_fillers: selectedFillers,
            selected_catalog_items: (item.customization?.selectedCatalogItems || []).map(
              (catalogItem) => ({
                catalog_item_id: catalogItem.catalogItemId,
                quantity: catalogItem.quantity,
              })
            ),
            greeting_card: greeting?.enabled
              ? {
                greeting_type: greeting.type.trim(),
                greeting_to: greeting.to.trim(),
                greeting_from: greeting.from.trim(),
                custom_text: greeting.message.trim() || undefined,
              }
              : undefined,
          }
        }

        return {
          product_id: getPredefinedProductId(item),
          product_size_id: item.customization?.productSizeId || '',
          quantity: item.quantity,
          selected_colors: hasSelectedColors ? selectedColors : undefined,
          greeting_card: greeting?.enabled
            ? {
              greeting_type: greeting.type.trim(),
              greeting_to: greeting.to.trim(),
              greeting_from: greeting.from.trim(),
              custom_text: greeting.message.trim() || undefined,
            }
            : undefined,
        }
      }),
    }

    try {
      setIsPlacingOrder(true)
      setSubmitError('')

      const response = await orderApi.placeOrder<PlaceOrderResponse<PlaceOrderData>>(payload)
      const responseData = response?.data ?? null

      const token = localStorage.getItem('accessToken')
      const role = (localStorage.getItem('role') || '').toUpperCase()
      const isCustomerLoggedIn = Boolean(token) && role === 'CUSTOMER'

      if (!isCustomerLoggedIn) {
        const guestOrderId = responseData?.id

        if (guestOrderId) {
          addGuestOrderId(guestOrderId)
        }
      }

      if (responseData && (responseData as any).stripe_checkout_url) {
        clearCart()
        clearGreetingDraft()
        window.location.href = (responseData as any).stripe_checkout_url
      } else if (responseData) {
        skipEmptyCartRedirectRef.current = true
        persistOrderConfirmation({
          submittedAt: new Date().toISOString(),
          placedOrder: responseData,
          paymentMethodFallback: form.paymentMethod,
        })
        clearCart()
        clearGreetingDraft()
        router.push('/shipping/order-confirmation')
      }
    } catch (error) {
      setSubmitError(extractOrderErrorMessage(error))
    } finally {
      setIsPlacingOrder(false)
    }
  }
  const convertTimeSlotTo24Hr = (slot: string): string => {
    if (!slot) return ''

    // slot looks like "04 PM - 05 PM"
    // we take just the start time "04 PM"
    const startPart = slot.split(' - ')[0].trim() // "04 PM"
    const [hourStr, period] = startPart.split(' ') // ["04", "PM"]
    let hour = parseInt(hourStr, 10)

    if (period === 'PM' && hour !== 12) hour += 12
    if (period === 'AM' && hour === 12) hour = 0

    return `${String(hour).padStart(2, '0')}:00`
  }
  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-9 lg:px-20 py-8">
      <CheckoutBreadcrumbs middleLabel={checkoutBreadcrumbLabel} />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-[560px_1fr] gap-10 sm:px-20">
        <div>
          <h1 className="text-[28px] leading-8 text-[#252525] tobia-medium">
            Delivery details
          </h1>

          <ContactSection
            form={form}
            errors={errors}
            setField={setField}
          />

          <DeliverySection
            form={form}
            errors={errors}
            setField={setField}
            isCustomerAuthorized={isCustomerAuthorized}
            savedAddresses={savedAddresses}
            isAddressDropdownOpen={isAddressDropdownOpen}
            setIsAddressDropdownOpen={setIsAddressDropdownOpen}
            selectedAddressId={selectedAddressId}
            isLoadingAddressBook={isLoadingAddressBook}
            isAddingAddress={isAddingAddress}
            setIsAddingAddress={setIsAddingAddress}
            newAddressInput={newAddressInput}
            setNewAddressInput={setNewAddressInput}
            isSavingNewAddress={isSavingNewAddress}
            addressDropdownError={addressDropdownError}
            applySelectedAddress={applySelectedAddress}
            saveAddressFromInput={saveAddressFromInput}
            saveEditedAddress={saveEditedAddress}
            isAreaDropdownOpen={isAreaDropdownOpen}
            setIsAreaDropdownOpen={setIsAreaDropdownOpen}
            lahoreAreas={lahoreAreas}
            billingSame={form.billingSame}
            onBillingSameChange={handleBillingSameChange}
          />
          {/* 
          <PaymentSection
            form={form}
            setField={setField}
          /> */}

          {/* <div className="mt-10 flex items-center gap-3">
            <Link
              href="/checkout"
              className="border border-[#252525] px-6 py-3 text-[18px] leading-6 text-[#252525] hover:bg-[#f5f0e8] transition-colors"
            >
              Back to Baskit
            </Link>

            <button
              onClick={handlePlaceOrder}
              disabled={isPlacingOrder}
              className="bg-[#252525] text-white border border-transparent px-6 py-3 text-[18px] leading-6 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {isPlacingOrder ? 'Placing order...' : 'Place order'}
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
            )} */}
        </div>

        <OrderSummary
          items={items}
          subtotal={subtotal}
          totalItems={totalItems}
          orderTotal={orderTotal}
          deliveryCharge={DELIVERY_CHARGE}
          discountCode={form.discountCode}
          setDiscountCode={(value) => setField('discountCode', value)}
          onPlaceOrder={handlePlaceOrder}
          isPlacingOrder={isPlacingOrder}
          submitError={submitError}
          errors={errors}
        />
      </div>
    </div>
  )
}

export default ShippingPage