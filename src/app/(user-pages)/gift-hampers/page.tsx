import HeroSection from "../gift-hampers/HeroSection"
import HamperPage from "./HamperPage"
import { giftHampersMetadata } from '@/lib/siteMetadata'

export const metadata = giftHampersMetadata
type GiftHampersPageProps = {
  searchParams?: Promise<{
    category?: string
    occasion?: string
  }>
}

const page = async ({ searchParams }: GiftHampersPageProps) => {
  const resolvedSearchParams = searchParams ? await Promise.resolve(searchParams) : undefined
  const categoryId = resolvedSearchParams?.category || undefined
  const occasionName = resolvedSearchParams?.occasion || undefined

  return (
    <div>
      <HeroSection />
      <HamperPage categoryId={categoryId} occasionName={occasionName} />
    </div>
  )
}

export default page