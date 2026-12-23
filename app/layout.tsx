import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import MotionProvider from '@/components/MotionProvider';
import FloatingActions from '@/components/FloatingActions';
import Preloader from '@/components/Preloader';
import { STUDIO_CONFIG } from '@/lib/studio-config';

const plusJakarta = localFont({
  src: './fonts/plus-jakarta-sans-200-800.woff2',
  weight: '200 800',
  style: 'normal',
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = localFont({
  src: './fonts/dm-sans-100-1000.woff2',
  weight: '100 1000',
  style: 'normal',
  variable: '--font-dm-sans',
  display: 'swap',
});

const ibmPlexMono = localFont({
  src: [
    {
      path: './fonts/ibm-plex-mono-400.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/ibm-plex-mono-500.woff2',
      weight: '500',
      style: 'normal',
    },
  ],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const SITE_TITLE =
  'Pixel & Code — Tanik Sharma | Independent Website Designer & Developer';
const SITE_DESCRIPTION =
  'Personal portfolio and creative brand of Tanik Sharma, an Independent Website Designer & Developer crafting custom websites, WordPress development, modern UI/UX design, responsive websites, and custom web solutions. Think it. Design it. Build it.';

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO_CONFIG.siteUrl),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    'Tanik Sharma',
    'Pixel & Code',
    'Independent Website Designer & Developer',
    'Custom Website Design',
    'Website Development',
    'WordPress Development',
    'Responsive Website Design',
    'Modern UI/UX Design',
    'Custom Web Solutions',
    'freelance web designer',
  ],
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/images/logo-transparent.png',
    shortcut: '/images/logo-transparent.png',
    apple: '/images/Logo.jpeg',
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
        alt: 'Pixel & Code — Tanik Sharma, Independent Website Designer & Developer',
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
  alternateName: 'Tanik Sharma — Pixel & Code',
  description: SITE_DESCRIPTION,
  url: STUDIO_CONFIG.siteUrl,
  telephone: STUDIO_CONFIG.phoneDisplay,
  slogan: STUDIO_CONFIG.tagline,
  founder: {
    '@type': 'Person',
    name: 'Tanik Sharma',
    jobTitle: 'Independent Website Designer & Developer',
  },
  logo: `${STUDIO_CONFIG.siteUrl}/images/Logo.jpeg`,
  image: `${STUDIO_CONFIG.siteUrl}/images/hero_studio_visual_1797694259883.jpg`,
  sameAs: [
    STUDIO_CONFIG.instagramUrl,
    STUDIO_CONFIG.facebookUrl,
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: STUDIO_CONFIG.phoneDisplay,
    contactType: 'customer service',
    email: STUDIO_CONFIG.email,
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
          <Preloader />
          {children}
          <FloatingActions />
        </MotionProvider>
      </body>
    </html>
  );
}
