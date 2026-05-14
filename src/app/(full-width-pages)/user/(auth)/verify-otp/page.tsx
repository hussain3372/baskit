import VerifyEmailOtpPage from '@/components/auth/user/VerifyEmailOtpPage'
import React from 'react'
import { verifyOtpMetadata } from '@/lib/siteMetadata'

export const metadata = verifyOtpMetadata

const page = () => {
  return <VerifyEmailOtpPage />
}

export default page