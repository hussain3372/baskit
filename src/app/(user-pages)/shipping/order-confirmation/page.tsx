import { shippingOrderConfirmationMetadata } from '@/lib/siteMetadata'
import OrderConfirmationClient from './OrderConfirmationClient'

export const metadata = shippingOrderConfirmationMetadata

export default function OrderConfirmationPage() {
  return <OrderConfirmationClient />
}
