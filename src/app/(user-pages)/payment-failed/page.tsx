import { paymentFailedMetadata } from '@/lib/siteMetadata'
import PaymentFailed from "./PaymentFailed"

export const metadata = paymentFailedMetadata

const page = () => {
    return (
        <div>
            <PaymentFailed />
        </div>
    )
}

export default page