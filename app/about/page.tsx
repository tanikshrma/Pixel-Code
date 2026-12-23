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
  title: 'About Tanik Sharma — Pixel & Code',
  description:
    'Meet Tanik Sharma, Independent Website Designer & Developer behind Pixel & Code—independently designing and developing custom websites, WordPress sites, responsive designs, and modern UI/UX solutions.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About Tanik Sharma — Pixel & Code',
    description:
      'Meet Tanik Sharma, Independent Website Designer & Developer behind Pixel & Code—independently designing and developing custom websites, WordPress sites, responsive designs, and modern UI/UX solutions.',
    url: '/about',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Tanik Sharma — Pixel & Code',
    description:
      'Meet Tanik Sharma, Independent Website Designer & Developer behind Pixel & Code—independently designing and developing custom websites, WordPress sites, responsive designs, and modern UI/UX solutions.',
  },
};

const EXPERTISE_PILLARS = [
  {
    index: '01',
    title: 'Custom Website Design',
    description:
      'Tailored layouts, deliberate typography, and strong visual identity designed from scratch to fit your business and audience.',
  },
  {
    index: '02',
    title: 'Website Development',
    description:
      'Clean, fast, production-ready websites engineered with modern Next.js, React, and semantic web standards.',
  },
  {
    index: '03',
    title: 'WordPress Development',
    description:
      'Flexible, custom-styled WordPress websites built so you can update pages and publish content effortlessly without bloated themes.',
  },
  {
    index: '04',
    title: 'Responsive Website Design',
    description:
      'Fluid, mobile-first layouts crafted and refined across phones, tablets, laptops, and wide desktop screens.',
  },
  {
    index: '05',
    title: 'Modern UI/UX Design',
    description:
      'Intuitive navigation, purposeful hierarchy, and friction-free interactions that turn curious visitors into genuine leads.',
  },
  {
    index: '06',
    title: 'Custom Web Solutions',
    description:
      'Bespoke landing pages, event registrations, e-commerce builds, and tailored web features shaped around your exact workflow.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="About Me · Pixel & Code"
          title="Tanik Sharma —"
          accent="Independent Designer & Developer."
          description="Pixel & Code is my personal portfolio and creative brand. I independently design and build complete websites for businesses, brands, and individuals—handling every stage directly from concept to launch."
          meta={[
            { label: 'Work Model', value: 'Independent Freelancer' },
            { label: 'Brand', value: 'Pixel & Code' },
            { label: 'Client Projects', value: '13+' },
            { label: 'Communication', value: 'Direct 1-on-1' },
          ]}
          action={{ label: 'Work With Me', href: '/contact' }}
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
                  <span>My Expertise</span>
                </div>
                <h2
                  id="expertise-heading"
                  className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
                >
                  Where Design Meets Reliable Code
                </h2>
              </div>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {EXPERTISE_PILLARS.map((pillar, idx) => (
                <Reveal key={pillar.index} delay={idx * 0.05} className="h-full">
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
          description="Tell me about your website idea and I will personally shape a clear path from concept to launch."
          primaryLabel="Contact Me"
          primaryHref="/contact"
        />
      </main>
      <Footer />
    </div>
  );
}
