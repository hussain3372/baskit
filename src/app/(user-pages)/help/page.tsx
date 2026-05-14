import React from 'react'
import { helpMetadata } from '@/lib/siteMetadata'
import HelpSupport from './Helpsupport '
import HelpFaqs from './HelpFaqs'
import FaqSection from '@/components/Faqsection'
export const metadata = helpMetadata
export default function page() {
  return (
    <div>
        <HelpSupport />
        {/* <HelpFaqs /> */}
        <FaqSection />
    </div>
  )
}
