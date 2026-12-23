import type { Metadata } from 'next';
import { Clock, ShieldCheck } from 'lucide-react';
import { STUDIO_CONFIG } from '@/lib/studio-config';
import Navbar from '@/components/Navbar';
import PageHeader from '@/components/PageHeader';
import ContactSection from '@/components/ContactSection';
import Reveal from '@/components/Reveal';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Contact Tanik Sharma — Pixel & Code',
  description:
    'Start your website project directly with Tanik Sharma (Pixel & Code). Submit a project inquiry online or chat on WhatsApp at +91 98822 19766.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Tanik Sharma — Pixel & Code',
    description:
      'Start your website project directly with Tanik Sharma (Pixel & Code). Submit a project inquiry online or chat on WhatsApp at +91 98822 19766.',
    url: '/contact',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Tanik Sharma — Pixel & Code',
    description:
      'Start your website project directly with Tanik Sharma (Pixel & Code). Submit a project inquiry online or chat on WhatsApp at +91 98822 19766.',
  },
};

interface ContactPageProps {
  searchParams: Promise<{ service?: string }>;
}

const INQUIRY_HIGHLIGHTS = [
  {
    icon: Clock,
    title: '24-Hour Response',
    description:
      'Every project brief is reviewed personally by Tanik Sharma with a thoughtful reply within one business day.',
  },
  {
    icon: WhatsAppIcon,
    title: 'Direct WhatsApp Chat',
    description: `Prefer a quick chat? Message me directly on WhatsApp at ${STUDIO_CONFIG.phoneDisplay}.`,
  },
  {
    icon: ShieldCheck,
    title: 'Clear Scope & Estimate',
    description:
      'I outline recommended deliverables, realistic timelines, and transparent pricing before kickoff.',
  },
];

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const { service } = await searchParams;

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Contact & Inquiries"
          title="Let's Talk About"
          accent="Your Next Website."
          description="Share your project requirements using the inquiry form below, or message directly on WhatsApp for a quick one-on-one chat about your goals."
        />

        {/* Business Inquiry Highlights Strip */}
        <section
          aria-label="What to expect"
          className="bg-[#111111] py-10"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {INQUIRY_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 0.05}>
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#F5B942]/35 bg-[#0B0B0B]">
                        <Icon
                          className="h-4 w-4 text-[#F5B942]"
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5]">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-[13.5px] leading-[1.6] text-[#A1A1A1]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <ContactSection key={service || 'default'} initialService={service} />
      </main>
      <Footer />
    </div>
  );
}
