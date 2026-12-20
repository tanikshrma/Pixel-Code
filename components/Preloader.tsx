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

    let alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem('pixel_code_intro_seen') === '1';
      if (!alreadyShown) {
        sessionStorage.setItem('pixel_code_intro_seen', '1');
      }
    } catch {
      // Ignore storage access errors in private iframes
    }

    if (prefersReduced || alreadyShown) {
      const immediate = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(immediate);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1450);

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
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#0B0B0B] px-6 select-none"
        >
          {/* Subtle ambient warm amber glow behind the logo */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 0.85, 0.45], scale: [0.7, 1.08, 1] }}
            transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#F5B942]/14 blur-3xl sm:h-96 sm:w-96"
          />

          {/* Subtle architectural frame lines */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-transparent via-[#F5B942] to-transparent"
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Animated Transparent Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.82, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <motion.div
                animate={{ scale: [1, 1.04, 1] }}
                transition={{
                  duration: 1.4,
                  ease: 'easeInOut',
                  delay: 0.25,
                }}
              >
                <Image
                  src="/images/logo-transparent.png"
                  alt="Pixel & Code"
                  width={512}
                  height={583}
                  priority
                  referrerPolicy="no-referrer"
                  className="h-20 w-auto object-contain sm:h-24"
                />
              </motion.div>
            </motion.div>

            {/* Brand Wordmark Reveal */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 font-display text-[26px] font-semibold tracking-tight text-[#F5F5F5] sm:text-[32px]"
            >
              Pixel <span className="text-[#F5B942]">&amp;</span> Code
            </motion.p>

            {/* Tagline Reveal */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 font-mono text-[11px] tracking-[0.2em] text-[#A1A1A1] uppercase sm:text-[12px]"
            >
              Think it. Design it. Build it.
            </motion.p>

            {/* Minimal Progress Hairline */}
            <div className="mt-8 h-[2px] w-44 overflow-hidden bg-white/10 sm:w-52">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.25, ease: [0.65, 0, 0.35, 1] }}
                className="h-full w-full origin-left bg-[#F5B942]"
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
