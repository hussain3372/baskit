import { paymentSuccessMetadata } from '@/lib/siteMetadata'
import PaymentSuccess from "./PaymentSuccess"

export const metadata = paymentSuccessMetadata

const page = () => {
    return (
        <div>
          <PaymentSuccess />
        </div>
    )
}

export default page