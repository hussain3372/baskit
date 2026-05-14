import React from 'react'
import { aboutMetadata } from '@/lib/siteMetadata'
import WhyWeStarted from './WhyWeStarted'
import OurPromise from './OurPromise'
import Specialoffer from './SpecialOffer'
import HowItWorks from './HowItWorks'
import BuildYourBaskitSection from '../NewHome/Buildyourbaskitsection'
export const metadata = aboutMetadata

export default function page() {
  return (
    <div>
      <WhyWeStarted />
      <HowItWorks />
      <BuildYourBaskitSection />
      <OurPromise />
      
    </div>
  )
}
