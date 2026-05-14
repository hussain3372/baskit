import type { Metadata, Viewport } from 'next'

const BASE_URL = 'https://thebaskit.shop'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FF576C',
}

export const metadata: Metadata = {
  title: {
    default: 'Baskit | Thoughtful Gift Baskets & Beautiful Bouquets',
    template: '%s | Baskit',
  },
  description:
    'Baskit offers beautifully curated gift baskets and fresh floral bouquets for every occasion. From ready-made gifts to fully customized creations, we make it easy to send something meaningful, personal, and memorable — delivered across Pakistan.',
  keywords: [
    'gift baskets',
    'flower bouquets',
    'custom gift baskets',
    'custom bouquets',
    'gift hampers',
    'luxury gift hampers',
    'online gift shop',
    'birthday gifts',
    'anniversary gifts',
    'wedding gifts',
    'baby shower gifts',
    'eid gifts',
    'valentines day gifts',
    'mothers day gifts',
    'fathers day gifts',
    'graduation gifts',
    'corporate gifts',
    'get well soon gifts',
    'fresh flower delivery',
    'chocolate gift baskets',
    'spa gift baskets',
    'fruit gift baskets',
    'gourmet gift baskets',
    'personalized gifts',
    'same day gift delivery',
    'send gifts Pakistan',
    'gifts delivery Lahore',
    'gifts delivery Karachi',
    'gifts delivery Islamabad',
    'flowers delivery Pakistan',
    'online gifting Pakistan',
    'Baskit',
    'Baskit gifts',
    'thebaskit.shop',
  ],
  authors: [{ name: 'Baskit Team' }],
  creator: 'Baskit',
  metadataBase: new URL(BASE_URL),
  openGraph: {
    title: 'Baskit | Curated Gift Baskets & Custom Bouquets',
    description:
      'Discover ready-made gift baskets and fresh bouquets, or design your own custom gift with Baskit. Thoughtfully crafted, personally delivered.',
    url: BASE_URL,
    siteName: 'Baskit',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${BASE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Baskit — Thoughtful Gift Baskets & Beautiful Bouquets',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Baskit | Custom Gifts & Floral Bouquets',
    description:
      'Create meaningful gifts with Baskit. Choose from curated baskets or design your own with flowers, chocolates, and more.',
    images: [`${BASE_URL}/og-image.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  alternates: {
    canonical: BASE_URL,
  },
}

export const signInMetadata: Metadata = {
  title: 'Sign In',
  description:
    'Sign in to your Baskit account to track orders, manage your wishlist, and access your personalized gift experience.',
  keywords: ['Baskit login', 'sign in Baskit', 'gift shop account', 'Baskit account'],
  openGraph: {
    title: 'Sign In | Baskit',
    description: 'Access your Baskit account to track orders and manage your personalized gifts.',
    url: `${BASE_URL}/auth/signin`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const verifyOtpMetadata: Metadata = {
  title: 'Verify OTP',
  description:
    'Enter the one-time password sent to your phone or email to securely verify your Baskit account.',
  keywords: ['OTP verification', 'Baskit verify', 'account verification'],
  openGraph: {
    title: 'Verify OTP | Baskit',
    description: 'Securely verify your Baskit account with a one-time password.',
    url: `${BASE_URL}/auth/verify-otp`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const emailAuthMetadata: Metadata = {
  title: 'Continue with Email',
  description:
    'Sign in or create your Baskit account using your email address for a seamless gifting experience.',
  keywords: ['email sign in', 'Baskit email login', 'create Baskit account'],
  openGraph: {
    title: 'Continue with Email | Baskit',
    description: 'Use your email to sign in or register with Baskit and start sending beautiful gifts.',
    url: `${BASE_URL}/auth/email`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const completeProfileMetadata: Metadata = {
  title: 'Complete Profile',
  description:
    'Finish setting up your Baskit profile so you can continue with your account and orders.',
  keywords: ['complete profile', 'Baskit profile setup', 'account setup'],
  openGraph: {
    title: 'Complete Profile | Baskit',
    description: 'Complete your profile to finish setting up your Baskit account.',
    url: `${BASE_URL}/auth/complete-profile`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const aboutMetadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Baskit — our story, our mission, and our passion for creating thoughtful, beautifully curated gift baskets and bouquets that make every moment memorable.',
  keywords: ['about Baskit', 'Baskit story', 'gift shop Pakistan', 'who is Baskit', 'gifting brand Pakistan', 'Baskit mission'],
  openGraph: {
    title: 'About Us | Baskit',
    description: 'Discover the story behind Baskit — a brand built on thoughtful gifting and beautiful presentation.',
    url: `${BASE_URL}/about`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/about` },
}

export const basketSummaryMetadata: Metadata = {
  title: 'Basket Summary',
  description:
    'Review the contents of your custom gift basket before placing your order. Make sure everything is just right.',
  keywords: ['basket summary', 'review gift basket', 'custom basket order', 'gift basket checkout'],
  openGraph: {
    title: 'Basket Summary | Baskit',
    description: 'Review and confirm your custom gift basket before checking out.',
    url: `${BASE_URL}/basket-summary`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const bouquetSummaryMetadata: Metadata = {
  title: 'Bouquet Summary',
  description:
    'Review your custom bouquet selection before placing your order. Check flowers, wrapping, and add-ons.',
  keywords: ['bouquet summary', 'review bouquet', 'custom bouquet order', 'flower order summary'],
  openGraph: {
    title: 'Bouquet Summary | Baskit',
    description: 'Confirm your custom bouquet before checkout — flowers, wrapping, and personal touches.',
    url: `${BASE_URL}/bouquet-summary`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const bouquetMetadata: Metadata = {
  title: 'Fresh Flower Bouquets',
  description:
    'Explore Baskit\'s stunning collection of fresh flower bouquets — from classic roses to seasonal blooms. Perfect for birthdays, anniversaries, and every celebration in between.',
  keywords: [
    'flower bouquets',
    'fresh bouquets',
    'buy flowers online Pakistan',
    'rose bouquets',
    'seasonal flowers',
    'birthday bouquets',
    'anniversary flowers',
    'order flowers online',
    'flowers delivery Pakistan',
    'Baskit flowers',
  ],
  openGraph: {
    title: 'Fresh Flower Bouquets | Baskit',
    description: 'Shop beautiful, fresh floral bouquets for every occasion. Order online and get them delivered.',
    url: `${BASE_URL}/bouqets`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/bouqets` },
}

export const bouquetCustomizationMetadata: Metadata = {
  title: 'Customize Your Bouquet',
  description:
    'Design your perfect bouquet with Baskit. Pick your favorite flowers, choose a wrapping style, and add a personal message — we\'ll bring your vision to life.',
  keywords: [
    'custom bouquet',
    'personalized bouquet',
    'design your bouquet',
    'bespoke flowers',
    'build a bouquet',
    'custom flower arrangement',
    'personalized flower delivery',
  ],
  openGraph: {
    title: 'Customize Your Bouquet | Baskit',
    description: 'Design a one-of-a-kind bouquet with Baskit. Choose your flowers, wrapping, and personal message.',
    url: `${BASE_URL}/bouqets-customization`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/bouqets-customization` },
}

export const checkoutMetadata: Metadata = {
  title: 'Checkout',
  description:
    'Complete your Baskit order. Enter your delivery details and payment information to send your gift.',
  keywords: ['checkout', 'place order', 'gift delivery checkout', 'Baskit order'],
  openGraph: {
    title: 'Checkout | Baskit',
    description: 'Finalize your gift order and enter delivery details.',
    url: `${BASE_URL}/checkout`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const shippingMetadata: Metadata = {
  title: 'Shipping Details',
  description:
    'Enter your shipping and payment details to complete your Baskit order safely and smoothly.',
  keywords: ['shipping details', 'delivery details', 'gift delivery checkout', 'Baskit shipping'],
  openGraph: {
    title: 'Shipping Details | Baskit',
    description: 'Complete your order by entering delivery and payment details.',
    url: `${BASE_URL}/shipping`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const favouriteMetadata: Metadata = {
  title: 'My Favourites',
  description:
    'View and manage your saved favourite gifts and bouquets on Baskit. Come back to them anytime.',
  keywords: ['saved gifts', 'wishlist', 'favourite gifts', 'Baskit favourites', 'saved bouquets'],
  openGraph: {
    title: 'My Favourites | Baskit',
    description: 'Browse your saved favourite gifts and bouquets on Baskit.',
    url: `${BASE_URL}/favourite`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const basketCustomizationMetadata: Metadata = {
  title: 'Get a Quote',
  description:
    'Need a custom gift order or bulk hampers? Get a personalized quote from Baskit for corporate gifting, events, or large orders.',
  keywords: [
    'gift quote',
    'corporate gifting Pakistan',
    'bulk gift baskets',
    'event gift hampers',
    'custom order quote',
    'Baskit corporate gifts',
    'wholesale gift baskets',
  ],
  openGraph: {
    title: 'Get a Quote | Baskit',
    description: 'Request a personalized quote for bulk or corporate gift orders from Baskit.',
    url: `${BASE_URL}/basket-customization`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/basket-customization` },
}

export const basketQuoteConfirmationMetadata: Metadata = {
  title: 'Quote request submitted',
  description:
    'Your custom basket quote request was received. Review your details and estimated total while our vendor prepares your final quotation.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Quote request submitted | Baskit',
    description: 'Review your custom basket quote request details and estimate.',
    url: `${BASE_URL}/basket-customization/quote-confirmation`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/basket-customization/quote-confirmation` },
}

export const giftHampersMetadata: Metadata = {
  title: 'Gift Hampers & Curated Baskets',
  description:
    'Shop Baskit\'s curated gift hampers and baskets for every occasion. From luxury sets to themed collections — beautifully packed and ready to impress.',
  keywords: [
    'gift hampers',
    'gift hampers Pakistan',
    'curated gift baskets',
    'luxury hampers',
    'themed gift baskets',
    'eid hampers',
    'birthday hampers',
    'corporate hampers',
    'chocolate hampers',
    'gourmet hampers',
    'ready made gift baskets',
    'buy gift hampers online',
  ],
  openGraph: {
    title: 'Gift Hampers & Curated Baskets | Baskit',
    description: 'Explore Baskit\'s full range of curated gift hampers — luxury, themed, and occasion-ready.',
    url: `${BASE_URL}/gift-hampers`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/gift-hampers` },
}

export const helpMetadata: Metadata = {
  title: 'Help & Support',
  description:
    'Find answers to frequently asked questions about Baskit orders, deliveries, payments, returns, and more. We\'re here to help.',
  keywords: [
    'Baskit help',
    'Baskit FAQ',
    'gift delivery support',
    'order help',
    'Baskit customer support',
    'return policy',
    'delivery questions',
  ],
  openGraph: {
    title: 'Help & Support | Baskit',
    description: 'Get answers to your questions about ordering, delivery, and more at Baskit.',
    url: `${BASE_URL}/help`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/help` },
}

export const myOrdersMetadata: Metadata = {
  title: 'My Orders',
  description:
    'View all your past and current Baskit orders in one place. Track deliveries and review your gifting history.',
  keywords: ['my orders', 'Baskit order history', 'track orders', 'gift orders'],
  openGraph: {
    title: 'My Orders | Baskit',
    description: 'View and manage all your Baskit orders and delivery status.',
    url: `${BASE_URL}/my-orders`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const orderDetailMetadata: Metadata = {
  title: 'Order Details',
  description:
    'View the full details of your Baskit order including items, delivery address, and order status.',
  keywords: ['order detail', 'Baskit order', 'gift order status'],
  openGraph: {
    title: 'Order Details | Baskit',
    description: 'Full breakdown of your Baskit order — items, status, and delivery info.',
    url: `${BASE_URL}/my-orders/detail`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const paymentFailedMetadata: Metadata = {
  title: 'Payment Failed',
  description:
    'Your payment could not be processed. Please try again or use a different payment method to complete your Baskit order.',
  keywords: ['payment failed', 'order failed', 'retry payment'],
  openGraph: {
    title: 'Payment Failed | Baskit',
    description: 'Something went wrong with your payment. Try again to complete your order.',
    url: `${BASE_URL}/payment-failed`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const paymentSuccessMetadata: Metadata = {
  title: 'Order Confirmed!',
  description:
    'Your Baskit order has been placed successfully. A confirmation has been sent to you. Thank you for gifting with Baskit!',
  keywords: ['order confirmed', 'payment success', 'Baskit order placed'],
  openGraph: {
    title: 'Order Confirmed | Baskit',
    description: 'Your gift is on its way! Thank you for placing an order with Baskit.',
    url: `${BASE_URL}/payment-success`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const shippingOrderConfirmationMetadata: Metadata = {
  title: 'Order placed',
  description:
    'Your Baskit order was placed successfully. Review your order ID, payment method, delivery details, and total on this confirmation page.',
  keywords: ['order confirmation', 'Baskit checkout', 'order placed'],
  openGraph: {
    title: 'Order placed | Baskit',
    description: 'Thank you — your order details and confirmation.',
    url: `${BASE_URL}/shipping/order-confirmation`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/shipping/order-confirmation` },
  robots: { index: false, follow: false },
}

export const productsMetadata: Metadata = {
  title: 'All Gifts & Products',
  description:
    'Browse Baskit\'s full range of gifts — from luxury hampers to fresh bouquets, chocolates, spa sets, and custom creations. Find the perfect gift for every occasion.',
  keywords: [
    'all gifts',
    'gift products',
    'shop gifts Pakistan',
    'buy gifts online',
    'luxury gifts',
    'gift ideas',
    'gift sets',
    'hampers and bouquets',
    'Baskit products',
  ],
  openGraph: {
    title: 'All Gifts & Products | Baskit',
    description: 'Explore Baskit\'s full gift collection — hampers, bouquets, chocolates, and more.',
  },
  alternates: { canonical: `${BASE_URL}/product` },
}

export function generateProductMetadata(product: {
  id: string | number
  name: string
  description: string
  slug?: string
  image?: string
  category?: string
  price?: string
}): Metadata {
  const productId = product.id
  return {
    title: product.name,
    description:
      product.description ||
      `Shop ${product.name} at Baskit. A beautifully curated gift perfect for any occasion. Order online and get it delivered across Pakistan.`,
    keywords: [product.name, product.category ?? 'gift', 'buy online Pakistan', 'Baskit gift', 'gift delivery Pakistan', 'custom gift'],
    openGraph: {
      title: `${product.name} | Baskit`,
      description:
        product.description ||
        `Discover ${product.name} — a thoughtful gift from Baskit, delivered across Pakistan.`,
      url: `${BASE_URL}/product/${productId}`,
      type: 'website',
      ...(product.image && {
        images: [{ url: product.image, width: 1200, height: 630, alt: product.name }],
      }),
    },
    alternates: { canonical: `${BASE_URL}/product/${productId}` },
  }
}

export const profileMetadata: Metadata = {
  title: 'My Profile',
  description:
    'Manage your Baskit profile — update your name, contact details, and delivery addresses.',
  keywords: ['Baskit profile', 'account details', 'manage profile'],
  openGraph: {
    title: 'My Profile | Baskit',
    description: 'Update your personal details and delivery addresses on Baskit.',
    url: `${BASE_URL}/profile`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const settingsMetadata: Metadata = {
  title: 'Account Settings',
  description:
    'Manage your Baskit account settings — notifications, privacy, linked accounts, and more.',
  keywords: ['Baskit settings', 'account settings', 'notification preferences'],
  openGraph: {
    title: 'Account Settings | Baskit',
    description: 'Control your Baskit account preferences and settings.',
    url: `${BASE_URL}/settings`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}

export const topSellingMetadata: Metadata = {
  title: 'Top Selling Gifts',
  description:
    'Discover Baskit\'s best-selling gift baskets and bouquets. Shop our most loved gifts — chosen by customers across Pakistan.',
  keywords: [
    'top selling gifts',
    'best sellers',
    'popular gifts Pakistan',
    'most loved gifts',
    'trending gifts',
    'best gift baskets',
    'popular bouquets',
    'Baskit best sellers',
  ],
  openGraph: {
    title: 'Top Selling Gifts | Baskit',
    description: 'Browse Baskit\'s most popular gifts — loved and ordered by customers across Pakistan.',
    url: `${BASE_URL}/top-selling`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/top-selling` },
}

export const trackOrderMetadata: Metadata = {
  title: 'Track Your Order',
  description:
    'Enter your order ID to track your Baskit delivery in real time. Know exactly when your gift will arrive.',
  keywords: [
    'track order',
    'Baskit order tracking',
    'delivery status',
    'where is my order',
    'gift delivery tracking',
  ],
  openGraph: {
    title: 'Track Your Order | Baskit',
    description: 'Check the real-time status of your Baskit gift delivery.',
    url: `${BASE_URL}/track-order`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/track-order` },
}

export const privacyPolicyMetadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Learn how Baskit collects, uses, and protects your personal information when you use our website and services.',
  keywords: ['Baskit privacy policy', 'data protection', 'privacy at Baskit'],
  openGraph: {
    title: 'Privacy Policy | Baskit',
    description: 'Our commitment to protecting your personal data and privacy at Baskit.',
    url: `${BASE_URL}/privacy-policy`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/privacy-policy` },
}

export const termsConditionsMetadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'Read the terms and conditions for using the Baskit website and services, including orders, payments, and delivery.',
  keywords: ['Baskit terms', 'conditions of use', 'gift shop terms'],
  openGraph: {
    title: 'Terms & Conditions | Baskit',
    description: 'The terms and conditions governing the use of Baskit services.',
    url: `${BASE_URL}/terms-and-conditions`,
    type: 'website',
  },
  alternates: { canonical: `${BASE_URL}/terms-and-conditions` },
}

export const trackingMetadata: Metadata = {
  title: 'Order Tracking',
  description:
    'Live tracking for your Baskit order. See real-time updates on your gift delivery status and estimated arrival.',
  keywords: [
    'order tracking',
    'live delivery tracking',
    'Baskit delivery status',
    'gift tracking',
    'real time order status',
  ],
  openGraph: {
    title: 'Order Tracking | Baskit',
    description: 'Follow your Baskit gift delivery in real time from dispatch to doorstep.',
    url: `${BASE_URL}/tracking`,
    type: 'website',
  },
  robots: { index: false, follow: false },
}
