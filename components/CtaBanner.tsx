import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Reveal from '@/components/Reveal';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { STUDIO_CONFIG } from '@/lib/studio-config';

interface CtaBannerProps {
  eyebrow?: string;
  heading?: string;
  accentWord?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  surface?: 'canvas' | 'surface';
}

export default function CtaBanner({
  eyebrow = 'Start a Project',
  heading = 'Ready to build something',
  accentWord = 'thoughtful?',
  description = 'Tell me about your website goals, timeline, or idea. I respond directly within 24 hours with a clear next step.',
  primaryLabel = 'Start Your Project',
  primaryHref = '/contact',
  secondaryLabel = `WhatsApp · ${STUDIO_CONFIG.phoneDisplay}`,
  secondaryHref = STUDIO_CONFIG.whatsappChatUrl,
  surface = 'surface',
}: CtaBannerProps) {
  const bgClass = surface === 'surface' ? 'bg-[#111111]' : 'bg-[#0B0B0B]';

  return (
    <section
      aria-label="Call to action"
      className={`border-t border-white/10 ${bgClass} py-20 lg:py-24`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="relative overflow-hidden border border-white/12 bg-[#161616] p-6 sm:p-12 lg:p-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#F5B942]/8 blur-3xl"
            />
            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end lg:gap-10">
              <div className="max-w-2xl">
                <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                  <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
                  <span>{eyebrow}</span>
                </div>
                <h2 className="font-display text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
                  {heading}{' '}
                  <span className="text-[#F5B942]">{accentWord}</span>
                </h2>
                <p className="mt-5 max-w-xl text-[15.5px] leading-[1.7] text-[#B3B3B3]">
                  {description}
                </p>
              </div>

              <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href={primaryHref}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 bg-[#F5B942] px-7 py-3.5 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors duration-200 hover:bg-[#F7C966] sm:w-auto"
                >
                  <span>{primaryLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {secondaryHref ? (
                  <a
                    href={secondaryHref}
                    target={secondaryHref.startsWith('http') ? '_blank' : undefined}
                    rel={
                      secondaryHref.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 border border-white/20 bg-transparent px-6 py-3.5 text-[14px] font-medium text-[#F5F5F5] whitespace-nowrap transition-colors duration-200 hover:border-[#F5B942] hover:text-[#F5B942] sm:w-auto"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#F5B942]" />
                    <span>{secondaryLabel}</span>
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
