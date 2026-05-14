import UserHeader from '@/layout/UserHeader'
import HomePage from './(user-pages)/NewHome/HomePage'
import FeatureFooter from '@/layout/FeatureFooter'
import MobileNav from '@/layout/MobileNav'
import JsonLd from '@/components/common/JsonLd'

const Page = () => {
  const organizationData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Baskit',
    url: 'https://thebaskit.shop',
    logo: 'https://thebaskit.shop/images/logo.svg',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '', // Add if available
      contactType: 'customer service',
    },
    sameAs: [
      // Add social media links here
    ],
  }

  const websiteData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Baskit',
    url: 'https://thebaskit.shop',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://thebaskit.shop/products?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <>
      <JsonLd data={organizationData} />
      <JsonLd data={websiteData} />
      {/* <UserHeader /> */}
      <HomePage />
      <MobileNav />
      <FeatureFooter />
    </>
  )
}

export default Page