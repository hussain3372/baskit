import dynamic from 'next/dynamic'
import React from 'react'
import USP from './USP'
import Hero from './Hero'
import CategoriesSection from './Categoriessection'
import OccasionsSection from './Occasionssection '
import HowItWorksSection from './Howitworkssection'
import BuildYourBaskitSection from './Buildyourbaskitsection'
import HomePrefetcher from './HomePrefetcher'
import BestSellers from './BestSellers'

// Defer heavy below-the-fold sections to prioritize Hero LCP
const RealMoments = dynamic(() => import('./RealMoments'), { ssr: true })
const Reviews = dynamic(() => import('./Reviews'), { ssr: true })
const FaqSection = dynamic(() => import('@/components/Faqsection'), { ssr: true })
const CtaBanner = dynamic(() => import('@/components/Ctabanner'), { ssr: true })

const HomePage = () => {
  return (
    <div>
      <HomePrefetcher />
      <Hero />
      <BestSellers />
      <CategoriesSection />
      <OccasionsSection />
      <HowItWorksSection />
      <BuildYourBaskitSection />
      <RealMoments />
      <Reviews />
      <FaqSection />
      <CtaBanner />
    </div>
  )
}

export default HomePage