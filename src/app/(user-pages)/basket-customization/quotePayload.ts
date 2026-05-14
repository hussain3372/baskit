import type { ShippingForm } from '../shipping/types'

/** Session-scoped draft (same tab / navigation). */
export const CUSTOM_BASKET_QUOTE_REQUEST_KEY = 'customBasketQuoteRequest'

/** Persists last submitted quote for demo / refresh (localStorage). */
export const CUSTOM_BASKET_QUOTE_REQUEST_CACHE_KEY = 'customBasketQuoteRequestCache'

export type StoredQuoteLineItem = {
  id: string
  name: string
  qty: number
  subtotal: number
}

export type StoredQuoteSummary = {
  basketContainer: string
  basketType: string
  basketWrap: string
  basketSize?: string
  items: StoredQuoteLineItem[]
  totalSelectedQty: number
}

export type StoredCustomBasketQuoteRequest = {
  referenceId: string
  submittedAt: string
  form: ShippingForm
  quoteSummary: StoredQuoteSummary
  address_line_1: string
  address_line_2: string
  country: string
  postal_code: string
}

export function parseStoredQuoteRequest(raw: string | null): StoredCustomBasketQuoteRequest | null {
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as Partial<StoredCustomBasketQuoteRequest>
    if (!data || typeof data !== 'object' || !data.form || !data.quoteSummary) return null
    return {
      ...data,
      referenceId:
        typeof data.referenceId === 'string' && data.referenceId.trim() ? data.referenceId : 'BKQ-PENDING',
      submittedAt:
        typeof data.submittedAt === 'string' && data.submittedAt.trim()
          ? data.submittedAt
          : new Date().toISOString(),
    } as StoredCustomBasketQuoteRequest
  } catch {
    return null
  }
}

export function persistQuoteRequest(payload: StoredCustomBasketQuoteRequest): void {
  if (typeof window === 'undefined') return
  const serialized = JSON.stringify(payload)
  try {
    sessionStorage.setItem(CUSTOM_BASKET_QUOTE_REQUEST_KEY, serialized)
    localStorage.setItem(CUSTOM_BASKET_QUOTE_REQUEST_CACHE_KEY, serialized)
  } catch {
    try {
      sessionStorage.setItem(CUSTOM_BASKET_QUOTE_REQUEST_KEY, serialized)
    } catch {
      /* ignore quota / private mode */
    }
  }
}

export function loadStoredQuoteRequest(): StoredCustomBasketQuoteRequest | null {
  if (typeof window === 'undefined') return null
  const raw =
    sessionStorage.getItem(CUSTOM_BASKET_QUOTE_REQUEST_KEY) ??
    localStorage.getItem(CUSTOM_BASKET_QUOTE_REQUEST_CACHE_KEY)
  return parseStoredQuoteRequest(raw)
}
