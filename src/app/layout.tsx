import { Manrope } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import "flatpickr/dist/flatpickr.css";
import { SidebarProvider } from '@/context/SidebarContext';
import { Metadata } from 'next';
import AuthGuard from '@/components/AuthGuard';
import ConditionalGtm from '@/components/common/ConditionalGtm';
import { ClientProvider } from './ClientProvider';
import { metadata as siteMetadata, viewport as siteViewport } from '@/lib/siteMetadata';
import WhatsAppFloatingButton from '@/layout/WhatsAppFloatingButton';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const helvetica = localFont({
  src: [
    {
      path: '../fonts/HelveticaNeueThin.otf',
      weight: '200',
      style: 'normal',
    },
    {
      path: '../fonts/HelveticaNeueLight.otf',
      weight: '300',
      style: 'normal',
    },
    {
      path: '../fonts/HelveticaNeueRoman.otf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../fonts/HelveticaNeueMedium.otf',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../fonts/HelveticaNeueBold.otf',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../fonts/HelveticaNeueBlack.otf',
      weight: '900',
      style: 'normal',
    },
  ],
  variable: '--font-helvetica',
  display: 'swap',
  preload: true,
});

const tobia = localFont({
  src: [
    {
      path: '../fonts/TobiasTRIAL-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../fonts/TobiasTRIAL-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../fonts/TobiasTRIAL-Heavy.woff2',
      weight: '700', 
      style: 'normal',
    },
  ],
  variable: '--font-tobia',
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  ...siteMetadata,
  metadataBase: new URL('https://thebaskit.shop'),
};
export const viewport = siteViewport;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${helvetica.variable} ${tobia.variable}`}
      suppressHydrationWarning
    >
      <body className={`${helvetica.className} antialiased`} suppressHydrationWarning>
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-100 focus:bg-white focus:px-4 focus:py-2 focus:text-[#FF576C] focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-W8DBKSWJ"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          ></iframe>
        </noscript>

        <ConditionalGtm />

        <ClientProvider>
          <AuthGuard>
            <SidebarProvider>
              <main id="main-content">
                {children}
              </main>
              {/* <WhatsAppFloatingButton /> */}
            </SidebarProvider>
          </AuthGuard>
        </ClientProvider>
      </body>
    </html>
  );
}
