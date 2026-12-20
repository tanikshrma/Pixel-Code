'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <section
      id="home"
      aria-label="Hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0B0B0B] pt-28 pb-10 lg:pt-32 lg:pb-12"
    >
      {/* Background Architectural Studio Visual */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <motion.div
          initial={{ scale: 1.05, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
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
        {/* Carefully balanced directional scrims for crisp headline legibility */}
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
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6 flex items-center gap-3 text-[12px] font-medium tracking-[0.14em] text-[#D4D4D4] uppercase"
            >
              <span className="h-px w-8 bg-[#F5B942]" aria-hidden="true" />
              <span>Independent Creative Web Studio</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F5F5F5]"
            >
              Good Ideas Deserve{' '}
              <span className="text-[#F5B942]">Great</span> Websites.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-[16px] leading-[1.68] text-[#B8B8B8] md:text-[17px]"
            >
              We design and develop thoughtful digital experiences that help
              businesses build their presence, connect with their audience, and
              grow online.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                href="#contact"
                className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#F5B942] px-7 py-3.5 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors duration-200 hover:bg-[#F7C966]"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="#work"
                className="inline-flex min-h-[48px] items-center gap-2.5 border border-white/20 bg-[#0B0B0B]/55 px-7 py-3.5 text-[14px] font-medium text-[#F5F5F5] whitespace-nowrap backdrop-blur-sm transition-colors duration-200 hover:border-[#F5B942] hover:text-[#F5B942]"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.div>
          </div>

          {/* Subtle Studio Statement */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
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

      {/* Bottom Scroll Anchor */}
      <div className="relative z-10 mx-auto mt-12 flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <a
          href="#work"
          className="inline-flex items-center gap-2.5 text-[12px] font-medium tracking-[0.1em] text-[#A1A1A1] uppercase transition-colors hover:text-[#F5B942]"
        >
          <span className="h-7 w-px bg-white/25" aria-hidden="true" />
          <span>Scroll to Selected Work</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <p className="text-[13px] font-medium text-[#A1A1A1] lg:hidden">
          Think it. Design it. <span className="text-[#F5B942]">Build it.</span>
        </p>
      </div>
    </section>
  );
}
