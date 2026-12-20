import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import SelectedWork from '@/components/SelectedWork';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Selected Work — Pixel & Code',
  description:
    'Explore 13 real website projects by Pixel & Code across event campaigns, healthcare e-commerce, art communities, political branding, and hospitality.',
  alternates: {
    canonical: '/work',
  },
  openGraph: {
    title: 'Selected Work — Pixel & Code',
    description:
      'Explore 13 real website projects by Pixel & Code across event campaigns, healthcare e-commerce, art communities, political branding, and hospitality.',
    url: '/work',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Selected Work — Pixel & Code',
    description:
      'Explore 13 real website projects by Pixel & Code across event campaigns, healthcare e-commerce, art communities, political branding, and hospitality.',
  },
};

export default function WorkPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main className="pt-24">
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#A1A1A1] transition-colors hover:text-[#F5B942]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
        <SelectedWork showHeaderLink={false} sectionId="all-projects" />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
