'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <section
      aria-label="Hero"
      className="relative flex min-h-[92svh] w-full flex-col justify-between overflow-hidden bg-[#0B0B0B] pt-28 pb-12 lg:pt-36 lg:pb-16"
    >
      {/* Background Architectural Studio Visual */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <motion.div
          initial={{ scale: 1.04, opacity: 0.72 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-full w-full"
        >
          <Image
            src="/images/hero_studio_visual_1797694259883.jpg"
            alt="Dark minimalist creative studio workspace with sculptural architectural geometry and matte black laptop"
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-[70%_center] lg:object-[68%_center]"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/88 to-[#0B0B0B]/35 lg:via-[#0B0B0B]/80 lg:to-[#0B0B0B]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]/70" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 sm:px-6 lg:px-10">
        <div className="grid w-full grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <div className="max-w-3xl lg:col-span-9">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6 flex items-center gap-3 text-[12px] font-medium tracking-[0.14em] text-[#D4D4D4] uppercase"
            >
              <span className="h-px w-8 bg-[#F5B942]" aria-hidden="true" />
              <span>Tanik Sharma &middot; Independent Website Designer &amp; Developer</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F5F5F5]"
            >
              Good Ideas Deserve{' '}
              <span className="text-[#F5B942]">Great</span> Websites.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-[16px] leading-[1.68] text-[#B8B8B8] md:text-[17px]"
            >
              I&apos;m Tanik Sharma, the Independent Website Designer &amp;
              Developer behind Pixel &amp; Code. I design and build custom,
              responsive websites for businesses, brands, and individuals.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            >
              <Link
                href="/contact"
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 bg-[#F5B942] px-7 py-3.5 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors duration-200 hover:bg-[#F7C966] sm:w-auto"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/work"
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 border border-white/20 bg-[#0B0B0B]/55 px-7 py-3.5 text-[14px] font-medium text-[#F5F5F5] whitespace-nowrap backdrop-blur-sm transition-colors duration-200 hover:border-[#F5B942] hover:text-[#F5B942] sm:w-auto"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.div>
          </div>

          {/* Subtle Studio Statement */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:col-span-3 lg:flex lg:justify-end"
          >
            <div className="border-t border-white/15 pt-4 text-right font-display text-[15px] leading-[1.6] font-medium tracking-tight text-[#E5E5E5]">
              <p>Think it.</p>
              <p>Design it.</p>
              <p className="text-[#F5B942]">Build it.</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Tagline Row (no anchor links) */}
      <div className="relative z-10 mx-auto mt-12 flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[12.5px] font-medium tracking-[0.06em] text-[#A1A1A1] uppercase">
          <span>Web Design &amp; Development</span>
          <span className="hidden text-white/20 sm:inline" aria-hidden="true">/</span>
          <span>13+ Launched Projects</span>
          <span className="hidden text-white/20 sm:inline" aria-hidden="true">/</span>
          <span>Direct 1-on-1 Collaboration</span>
        </div>

        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#F5B942] whitespace-nowrap transition-colors hover:text-[#F7C966]"
        >
          <span>View Services</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
