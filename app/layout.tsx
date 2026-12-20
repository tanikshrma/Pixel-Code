import type { Metadata } from 'next';
import { DM_Sans, IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import MotionProvider from '@/components/MotionProvider';
import FloatingActions from '@/components/FloatingActions';
import { STUDIO_CONFIG } from '@/lib/studio-config';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const SITE_TITLE = 'Pixel & Code — Independent Creative Web Studio';
const SITE_DESCRIPTION =
  'Independent creative web studio designing and building modern, responsive websites for businesses and brands. Think it. Design it. Build it.';

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO_CONFIG.siteUrl),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    'Pixel & Code',
    'web design studio',
    'website development',
    'creative web studio',
    'landing page design',
    'responsive websites',
    'event campaign websites',
    'e-commerce websites',
  ],
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: STUDIO_CONFIG.siteUrl,
    siteName: STUDIO_CONFIG.name,
    type: 'website',
    images: [
      {
        url: '/images/hero_studio_visual_1797694259883.jpg',
        width: 1200,
        height: 630,
        alt: 'Pixel & Code — Independent Creative Web Studio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/images/hero_studio_visual_1797694259883.jpg'],
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: STUDIO_CONFIG.name,
  description: SITE_DESCRIPTION,
  url: STUDIO_CONFIG.siteUrl,
  telephone: STUDIO_CONFIG.whatsappDisplay,
  slogan: STUDIO_CONFIG.tagline,
  image: `${STUDIO_CONFIG.siteUrl}/images/hero_studio_visual_1797694259883.jpg`,
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: STUDIO_CONFIG.whatsappDisplay,
    contactType: 'customer service',
    url: STUDIO_CONFIG.whatsappBaseUrl,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        className="bg-[#0B0B0B] text-[#F5F5F5] antialiased"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <MotionProvider>
          {children}
          <FloatingActions />
        </MotionProvider>
      </body>
    </html>
  );
}
