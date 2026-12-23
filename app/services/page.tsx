import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { SERVICES } from '@/data/services';
import Navbar from '@/components/Navbar';
import PageHeader from '@/components/PageHeader';
import ServiceIcon from '@/components/ServiceIcon';
import Process from '@/components/Process';
import CtaBanner from '@/components/CtaBanner';
import Reveal from '@/components/Reveal';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Services — Pixel & Code',
  description:
    'Custom website design, website development, WordPress development, responsive design, modern UI/UX design, and custom web solutions by Tanik Sharma (Pixel & Code).',
  alternates: {
    canonical: '/services',
  },
  openGraph: {
    title: 'Services — Pixel & Code',
    description:
      'Custom website design, website development, WordPress development, responsive design, modern UI/UX design, and custom web solutions by Tanik Sharma (Pixel & Code).',
    url: '/services',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Services — Pixel & Code',
    description:
      'Custom website design, website development, WordPress development, responsive design, modern UI/UX design, and custom web solutions by Tanik Sharma (Pixel & Code).',
  },
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Services"
          title="Design & Development"
          accent="Built Around Your Goals."
          description="Every business, brand, and individual needs a website built around their real goals. Here is how I help turn ideas into fast, thoughtful digital experiences."
          meta={[
            { label: 'Core Services', value: '06' },
            { label: 'Discovery to Launch', value: '4 Steps' },
            { label: 'Typical Reply Time', value: '< 24h' },
            { label: 'Device Coverage', value: 'All Screens' },
          ]}
          action={{ label: 'Discuss Your Scope', href: '/contact' }}
        />

        {/* Detailed Service Breakdown */}
        <section
          aria-label="Service offerings"
          className="bg-[#0B0B0B] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="divide-y divide-white/10 border-t border-b border-white/10">
              {SERVICES.map((service, idx) => (
                <Reveal key={service.slug} delay={Math.min(idx * 0.04, 0.2)}>
                  <article className="grid grid-cols-1 gap-10 py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
                    {/* Left: Number, Icon, Title */}
                    <div className="lg:col-span-5">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center border border-[#F5B942]/35 bg-[#111111]">
                          <ServiceIcon
                            iconKey={service.iconKey}
                            className="h-5 w-5 text-[#F5B942]"
                          />
                        </div>
                        <span className="font-mono text-[13px] tracking-[0.08em] text-[#F5B942] tabular-nums">
                          SERVICE {service.number}
                        </span>
                      </div>

                      <h2 className="mt-6 font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
                        {service.title}
                      </h2>

                      <p className="mt-3 text-[15px] leading-[1.65] text-[#A1A1A1]">
                        <span className="font-medium text-[#D4D4D4]">
                          Ideal for:{' '}
                        </span>
                        {service.idealFor}
                      </p>

                      <div className="mt-7">
                        <Link
                          href={`/contact?service=${encodeURIComponent(service.contactServiceValue)}`}
                          className="inline-flex min-h-[46px] items-center gap-2.5 border border-[#F5B942]/60 bg-transparent px-5 py-2.5 text-[13.5px] font-medium text-[#F5F5F5] whitespace-nowrap transition-colors hover:border-[#F5B942] hover:bg-[#F5B942] hover:text-[#0B0B0B]"
                        >
                          <span>{service.ctaLabel}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>

                    {/* Right: Detailed Explanation + Deliverables */}
                    <div className="flex flex-col justify-between lg:col-span-7">
                      <p className="text-[16px] leading-[1.75] text-[#C4C4C4]">
                        {service.detailedDescription}
                      </p>

                      <div className="mt-8 border border-white/10 bg-[#111111] p-6">
                        <h3 className="text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                          What&apos;s Included
                        </h3>
                        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {service.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-[14px] leading-[1.5] text-[#E5E5E5]"
                            >
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <Process />

        <CtaBanner
          eyebrow="Custom Scope"
          heading="Not sure which service fits"
          accentWord="best?"
          description="Tell me what you are building and what success looks like. I will recommend the simplest, most effective approach."
          primaryLabel="Talk Through Your Project"
          primaryHref="/contact"
          surface="canvas"
        />
      </main>
      <Footer />
    </div>
  );
}
