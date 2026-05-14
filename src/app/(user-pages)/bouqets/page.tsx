import HeroSection from "../bouqets/HeroSection"
import BouqetsPage from "./BouqetsPage"
import { bouquetMetadata } from '@/lib/siteMetadata'

export const metadata = bouquetMetadata
const page = () => {
  return (
    <div>
      <HeroSection />
      <BouqetsPage />
    </div>
  )
}

export default page