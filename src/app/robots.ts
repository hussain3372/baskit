import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin/',
        '/checkout/',
        '/shipping/',
        '/payment-success/',
        '/payment-failed/',
        '/profile/',
        '/settings/',
        '/my-orders/',
        '/favorites/',
        '/basket-summary/',
        '/bouqets-summary/',
        '/bouqets-customization/',
      ],
    },
    sitemap: 'https://thebaskit.shop/sitemap.xml',
  }
}
