import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import PageHeader from '@/components/PageHeader';
import About from '@/components/About';
import Process from '@/components/Process';
import WhyWorkWithUs from '@/components/WhyWorkWithUs';
import CtaBanner from '@/components/CtaBanner';
import Reveal from '@/components/Reveal';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'About — Pixel & Code',
  description:
    'Learn about Pixel & Code, an independent creative web studio crafting thoughtful, responsive websites with direct founder collaboration.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About — Pixel & Code',
    description:
      'Learn about Pixel & Code, an independent creative web studio crafting thoughtful, responsive websites with direct founder collaboration.',
    url: '/about',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About — Pixel & Code',
    description:
      'Learn about Pixel & Code, an independent creative web studio crafting thoughtful, responsive websites with direct founder collaboration.',
  },
};

const EXPERTISE_PILLARS = [
  {
    index: '01',
    title: 'Visual Strategy & UI Craft',
    description:
      'Strong typography, deliberate spacing, and calm editorial hierarchy that make your brand immediately legible and credible.',
  },
  {
    index: '02',
    title: 'Modern Front-End Engineering',
    description:
      'Clean Next.js, React, and WordPress builds optimized for speed, accessibility, SEO structure, and long-term maintainability.',
  },
  {
    index: '03',
    title: 'Conversion & User Clarity',
    description:
      'Every section, form, and button is structured to reduce friction—whether visitors are booking a pass, browsing products, or sending an inquiry.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="About Pixel & Code"
          title="Independent by Design."
          accent="Built for Clarity."
          description="We work directly with founders, small businesses, and growing brands to design and build websites that feel intentional, perform reliably, and stay easy to navigate across every screen."
          meta={[
            { label: 'Studio Model', value: 'Independent' },
            { label: 'Philosophy', value: 'Clarity First' },
            { label: 'Client Projects', value: '13+' },
            { label: 'Communication', value: 'Direct' },
          ]}
          action={{ label: 'Work With Us', href: '/contact' }}
        />

        <About showCta={false} />

        {/* Expertise Pillars */}
        <section
          aria-labelledby="expertise-heading"
          className="border-t border-white/10 bg-[#111111] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <Reveal>
              <div className="max-w-2xl">
                <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                  <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
                  <span>Our Expertise</span>
                </div>
                <h2
                  id="expertise-heading"
                  className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
                >
                  Where Design Meets Reliable Code
                </h2>
              </div>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {EXPERTISE_PILLARS.map((pillar, idx) => (
                <Reveal key={pillar.index} delay={idx * 0.06} className="h-full">
                  <div className="flex h-full flex-col justify-between border border-white/10 bg-[#0B0B0B] p-7">
                    <div>
                      <span className="font-mono text-[12px] text-[#F5B942] tabular-nums">
                        {pillar.index}
                      </span>
                      <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-[#F5F5F5]">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 text-[14.5px] leading-[1.68] text-[#A1A1A1]">
                        {pillar.description}
                      </p>
                    </div>
                    <div className="mt-8 h-px w-10 bg-[#F5B942]/50" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <Process />
        <WhyWorkWithUs />

        <CtaBanner
          eyebrow="Start a Conversation"
          heading="Ready to build something you're"
          accentWord="proud of?"
          description="Tell us about your website idea and we'll help shape the clearest path from concept to launch."
          primaryLabel="Contact Us"
          primaryHref="/contact"
        />
      </main>
      <Footer />
    </div>
  );
}
