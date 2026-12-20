import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import About from '@/components/About';
import Process from '@/components/Process';
import WhyWorkWithUs from '@/components/WhyWorkWithUs';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'About — Pixel & Code',
  description:
    'Learn more about Pixel & Code, an independent creative web studio crafting modern, responsive websites for businesses and brands.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About — Pixel & Code',
    description:
      'Learn more about Pixel & Code, an independent creative web studio crafting modern, responsive websites for businesses and brands.',
    url: '/about',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About — Pixel & Code',
    description:
      'Learn more about Pixel & Code, an independent creative web studio crafting modern, responsive websites for businesses and brands.',
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main className="pt-28">
        <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#A1A1A1] transition-colors hover:text-[#F5B942]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <h1 className="mt-8 font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F5F5F5]">
            Independent by Design. <span className="text-[#F5B942]">Built for Clarity.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[16.5px] leading-[1.7] text-[#A1A1A1]">
            We work directly with founders, small businesses, and growing brands
            to design and build websites that feel intentional, perform reliably,
            and stay easy to navigate across every screen.
          </p>
        </div>

        <About showCta={false} />
        <Process />
        <WhyWorkWithUs />

        <section className="border-t border-white/10 bg-[#111111] py-16">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-10">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
                Ready to start a conversation?
              </h2>
              <p className="mt-2 text-[15px] text-[#A1A1A1]">
                Tell us about your website idea and we&apos;ll help shape the next step.
              </p>
            </div>
            <Link
              href="/#contact"
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 bg-[#F5B942] px-6 py-3 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
