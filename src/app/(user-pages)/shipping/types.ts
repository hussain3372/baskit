import type { PaymentMethod } from '@/api/order/types'

export type ShippingForm = {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
  city: string
  area: string
  address: string
  postalCode: string
  deliveryType: 'instant' | 'scheduled'
  deliveryDate: string
  deliveryTime: string
  paymentMethod: PaymentMethod
  cardNumber: string
  cardholderName: string
  expiryDate: string
  cvc: string
  discountCode: string
  billingSame: boolean
}

export type SavedAddress = {
  id: number | string
  title: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  postalCode: string
  country: string
  fullAddress: string
}