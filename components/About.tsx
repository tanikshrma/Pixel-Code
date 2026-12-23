import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Reveal from '@/components/Reveal';

interface AboutProps {
  showCta?: boolean;
}

export default function About({ showCta = true }: AboutProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-white/10 bg-[#0B0B0B] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Studio Workspace Visual */}
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/10 bg-[#111111] lg:aspect-auto lg:h-full lg:min-h-[420px]">
              <Image
                src="/images/about_studio_workspace_1797694260007.jpg"
                alt="Minimalist dark creative web design studio interior with walnut desk, tall industrial windows, and warm brass lamp"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/45 via-transparent to-transparent" />
            </div>
          </Reveal>

          {/* About Me Story */}
          <Reveal delay={0.1} className="flex flex-col justify-center lg:col-span-6">
            <div>
              <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
                <span>About Me</span>
              </div>

              <h2
                id="about-heading"
                className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
              >
                Tanik Sharma. <span className="text-[#F5B942]">Independent Craft.</span>
              </h2>
              <p className="mt-2.5 font-mono text-[12.5px] tracking-[0.08em] text-[#F5B942] uppercase">
                Independent Website Designer &amp; Developer
              </p>

              <div className="mt-6 space-y-4 text-[15.5px] leading-[1.7] text-[#B3B3B3]">
                <p>
                  I&apos;m Tanik Sharma, an Independent Website Designer &amp;
                  Developer. Pixel &amp; Code is my personal portfolio and
                  creative brand where every project is handled personally by me
                  from first concept to launch—with no agency layers or handoffs.
                </p>
                <p>
                  I independently design and develop complete websites for
                  businesses, growing brands, and individuals—combining clear
                  communication with responsive interfaces built to earn trust
                  and deliver real results.
                </p>
                <p>
                  My work focuses on Custom Website Design, Website Development,
                  WordPress Development, Responsive Website Design, Modern UI/UX
                  Design, and Custom Web Solutions tailored around your goals.
                </p>
              </div>

              <div className="mt-8 border-t border-b border-white/10 py-5">
                <p className="font-display text-[19px] font-semibold tracking-tight text-[#F5F5F5]">
                  Think it. Design it.{' '}
                  <span className="text-[#F5B942]">Build it.</span>
                </p>
              </div>

              {showCta ? (
                <div className="mt-8">
                  <Link
                    href="/about"
                    className="inline-flex min-h-[46px] items-center gap-2.5 bg-[#F5B942] px-6 py-3 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                  >
                    <span>More About Me</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
