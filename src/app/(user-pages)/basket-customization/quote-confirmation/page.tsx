import { basketQuoteConfirmationMetadata } from '@/lib/siteMetadata'
import QuoteConfirmationClient from './QuoteConfirmationClient'

export const metadata = basketQuoteConfirmationMetadata

export default function QuoteConfirmationPage() {
  return <QuoteConfirmationClient />
}
