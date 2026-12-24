'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';

export default function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      const immediate = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(immediate);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 3500);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = '';
    }
  }, [visible]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="site-preloader"
          role="status"
          aria-live="polite"
          aria-label="Loading Pixel & Code"
          initial={{ y: 0 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#060606] px-6 select-none"
        >
          {/* Restrained soft warm-gold ambient lighting centered behind composition */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_48%_40%_at_50%_47%,rgba(245,185,66,0.075)_0%,rgba(245,185,66,0.02)_45%,transparent_75%)]"
          />

          {/* Subtle dark-gold architectural diagonal accents — extreme left edge */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-40 md:w-56"
          >
            <svg
              viewBox="0 0 220 900"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="pxcLeftFacet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#14110B" stopOpacity="0.65" />
                  <stop offset="55%" stopColor="#1C160C" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#080808" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="pxcLeftGoldEdge" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F5B942" stopOpacity="0" />
                  <stop offset="35%" stopColor="#B88728" stopOpacity="0.24" />
                  <stop offset="65%" stopColor="#F5B942" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#F5B942" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="pxcLeftInnerEdge" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F5B942" stopOpacity="0" />
                  <stop offset="50%" stopColor="#8E6920" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#F5B942" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="0,0 135,0 0,680" fill="url(#pxcLeftFacet)" />
              <line
                x1="135"
                y1="0"
                x2="0"
                y2="680"
                stroke="url(#pxcLeftGoldEdge)"
                strokeWidth="1.25"
              />
              <line
                x1="185"
                y1="0"
                x2="0"
                y2="900"
                stroke="url(#pxcLeftInnerEdge)"
                strokeWidth="1"
              />
            </svg>
          </motion.div>

          {/* Subtle dark-gold architectural diagonal accents — extreme right edge */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-40 md:w-56"
          >
            <svg
              viewBox="0 0 220 900"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="pxcRightFacet" x1="100%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#14110B" stopOpacity="0.65" />
                  <stop offset="55%" stopColor="#1C160C" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#080808" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="pxcRightGoldEdge" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F5B942" stopOpacity="0" />
                  <stop offset="35%" stopColor="#F5B942" stopOpacity="0.32" />
                  <stop offset="65%" stopColor="#B88728" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#F5B942" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="pxcRightInnerEdge" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F5B942" stopOpacity="0" />
                  <stop offset="50%" stopColor="#8E6920" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#F5B942" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="220,900 85,900 220,220" fill="url(#pxcRightFacet)" />
              <line
                x1="85"
                y1="900"
                x2="220"
                y2="220"
                stroke="url(#pxcRightGoldEdge)"
                strokeWidth="1.25"
              />
              <line
                x1="35"
                y1="900"
                x2="220"
                y2="0"
                stroke="url(#pxcRightInnerEdge)"
                strokeWidth="1"
              />
            </svg>
          </motion.div>

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Existing Original Logo Asset — slightly more prominent */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <Image
                src="/images/logo-transparent.png"
                alt="Pixel & Code"
                width={512}
                height={583}
                priority
                referrerPolicy="no-referrer"
                className="h-24 w-auto object-contain sm:h-28"
              />
            </motion.div>

            {/* Brand Wordmark Reveal */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 font-display text-[26px] font-semibold tracking-[-0.015em] text-[#F5F5F5] sm:text-[32px]"
            >
              Pixel <span className="text-[#F5B942]">&amp;</span> Code
            </motion.p>

            {/* Tagline Reveal */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2.5 font-sans text-[10.5px] font-medium tracking-[0.28em] text-[#9A958D] uppercase sm:text-[11.5px] sm:tracking-[0.32em]"
            >
              THINK IT. DESIGN IT. BUILD IT.
            </motion.p>

            {/* Thin Understated Progress Indicator */}
            <div className="mt-9 flex w-44 flex-col items-center sm:w-52">
              <div className="h-[1.5px] w-full overflow-hidden bg-white/[0.09]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 3.3, ease: [0.4, 0, 0.2, 1] }}
                  className="h-full w-full origin-left bg-[#F5B942]"
                />
              </div>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.7, ease: 'easeOut' }}
                className="mt-3 font-mono text-[9.5px] tracking-[0.28em] text-[#7A766F] uppercase sm:text-[10px]"
              >
                LOADING...
              </motion.span>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
