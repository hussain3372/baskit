import ContinueWithEmailPage from '@/components/auth/user/ContinueWithEmailPage'
import React from 'react'
import { emailAuthMetadata } from '@/lib/siteMetadata'

export const metadata = emailAuthMetadata

const page = () => {
  return <ContinueWithEmailPage />
}

export default page