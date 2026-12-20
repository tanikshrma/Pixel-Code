'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, STUDIO_CONFIG } from '@/lib/studio-config';

export default function FloatingActions() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleScrollTop = () => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const whatsappUrl = buildWhatsAppUrl();

  return (
    <div
      aria-label="Quick actions"
      className="fixed right-4 bottom-4 z-40 flex flex-col items-center gap-3 sm:right-6 sm:bottom-6"
    >
      {/* Back to Top Button (directly above WhatsApp, shown only after scroll) */}
      <AnimatePresence>
        {showBackToTop ? (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.88 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="group relative"
          >
            <span
              role="tooltip"
              className="pointer-events-none absolute top-1/2 right-full mr-3 hidden -translate-y-1/2 border border-white/15 bg-[#111111] px-3 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#F5F5F5] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:block"
            >
              Back to top
            </span>
            <button
              type="button"
              onClick={handleScrollTop}
              aria-label="Back to top"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-[#111111]/92 text-[#F5F5F5] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-[transform,border-color,color,background-color] duration-200 hover:scale-105 hover:border-[#F5B942] hover:bg-[#161616] hover:text-[#F5B942] active:scale-95 sm:h-12 sm:w-12"
            >
              <ArrowUp className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* WhatsApp Floating Circular Button */}
      <div className="group relative">
        <span
          role="tooltip"
          className="pointer-events-none absolute top-1/2 right-full mr-3 hidden -translate-y-1/2 border border-white/15 bg-[#111111] px-3 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#F5F5F5] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:block"
        >
          Chat on WhatsApp · {STUDIO_CONFIG.whatsappDisplay}
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat on WhatsApp at ${STUDIO_CONFIG.whatsappDisplay}`}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_26px_rgba(37,211,102,0.35)] transition-[transform,background-color,box-shadow] duration-200 hover:scale-105 hover:bg-[#20BD5A] hover:shadow-[0_12px_30px_rgba(37,211,102,0.45)] active:scale-95 sm:h-[52px] sm:w-[52px]"
        >
          <MessageCircle
            className="h-6 w-6"
            strokeWidth={2}
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}
