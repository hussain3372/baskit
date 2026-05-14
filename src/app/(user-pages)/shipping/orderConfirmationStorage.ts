import type { PaymentMethod, PlaceOrderData } from '@/api/order/types'

export const ORDER_CONFIRMATION_STORAGE_KEY = 'baskitOrderConfirmation'
export const ORDER_CONFIRMATION_CACHE_KEY = 'baskitOrderConfirmationCache'

export type StoredOrderConfirmation = {
  submittedAt: string
  placedOrder: PlaceOrderData
  paymentMethodFallback: PaymentMethod
}

export function persistOrderConfirmation(payload: StoredOrderConfirmation): void {
  if (typeof window === 'undefined') return
  const serialized = JSON.stringify(payload)
  try {
    sessionStorage.setItem(ORDER_CONFIRMATION_STORAGE_KEY, serialized)
    localStorage.setItem(ORDER_CONFIRMATION_CACHE_KEY, serialized)
  } catch {
    try {
      sessionStorage.setItem(ORDER_CONFIRMATION_STORAGE_KEY, serialized)
    } catch {
      /* ignore */
    }
  }
}

export function loadOrderConfirmation(): StoredOrderConfirmation | null {
  if (typeof window === 'undefined') return null
  const raw =
    sessionStorage.getItem(ORDER_CONFIRMATION_STORAGE_KEY) ??
    localStorage.getItem(ORDER_CONFIRMATION_CACHE_KEY)
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as Partial<StoredOrderConfirmation>
    if (!data?.placedOrder || typeof data.placedOrder !== 'object') return null
    return {
      submittedAt:
        typeof data.submittedAt === 'string' && data.submittedAt.trim()
          ? data.submittedAt
          : new Date().toISOString(),
      placedOrder: data.placedOrder as PlaceOrderData,
      paymentMethodFallback: (data.paymentMethodFallback as PaymentMethod) || 'COD',
    }
  } catch {
    return null
  }
}
