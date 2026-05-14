import CompleteProfilePage from '@/components/auth/user/CompleteProfilePage'
import React from 'react'
import { completeProfileMetadata } from '@/lib/siteMetadata'

export const metadata = completeProfileMetadata

const page = () => {
  return <CompleteProfilePage />
}

export default page