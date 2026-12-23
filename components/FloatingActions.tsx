'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { STUDIO_CONFIG } from '@/lib/studio-config';

export default function FloatingActions() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      aria-label="Quick actions"
      className="fixed right-4 bottom-4 z-40 flex flex-col items-center gap-3.5 sm:right-6 sm:bottom-6"
    >
      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop ? (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.85 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="group relative"
          >
            <span
              role="tooltip"
              className="pointer-events-none absolute top-1/2 right-full mr-3 hidden -translate-y-1/2 border border-white/15 bg-[#111111] px-3 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#F5F5F5] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:block"
            >
              Back to top
            </span>
            <motion.button
              type="button"
              onClick={handleScrollTop}
              aria-label="Back to top"
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.05 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#111111]/95 text-[#F5F5F5] shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors duration-200 hover:border-[#F5B942] hover:bg-[#181818] hover:text-[#F5B942] sm:h-12 sm:w-12"
            >
              <motion.span
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [1.5, -2.5, 1.5] }
                }
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="inline-flex items-center justify-center"
              >
                <ArrowUp
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </motion.span>
            </motion.button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Bottom-Right Floating WhatsApp Chat Button */}
      <div className="group relative">
        <span
          role="tooltip"
          className="pointer-events-none absolute top-1/2 right-full mr-3 hidden -translate-y-1/2 border border-white/15 bg-[#111111] px-3 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#F5F5F5] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:block"
        >
          Chat on WhatsApp
        </span>
        <a
          href={STUDIO_CONFIG.whatsappChatUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat on WhatsApp at ${STUDIO_CONFIG.phoneDisplay}`}
          className="relative flex h-12 w-12 items-center justify-center rounded-full shadow-[0_8px_24px_rgba(37,211,102,0.34)] sm:h-[52px] sm:w-[52px]"
        >
          <WhatsAppIcon
            variant="original"
            className="h-12 w-12 sm:h-[52px] sm:w-[52px]"
          />
        </a>
      </div>
    </div>
  );
}
