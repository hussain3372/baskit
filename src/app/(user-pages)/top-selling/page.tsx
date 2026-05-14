import { topSellingMetadata } from '@/lib/siteMetadata'
import TopSellingPage from "./TopSellingPage"

export const metadata = topSellingMetadata
const page = () => {
  return (
    <div>
      <TopSellingPage />
    </div>
  )
}

export default page