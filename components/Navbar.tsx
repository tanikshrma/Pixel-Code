'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Facebook,
  Instagram,
  Menu,
  MessageCircle,
  Radio,
  X,
} from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { buildWhatsAppUrl, STUDIO_CONFIG } from '@/lib/studio-config';

const NAV_ITEMS = [
  { label: 'Home', href: '/', index: '01' },
  { label: 'Our Work', href: '/work', index: '02' },
  { label: 'Services', href: '/services', index: '03' },
  { label: 'About', href: '/about', index: '04' },
  { label: 'Contact', href: '/contact', index: '05' },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [scrolled, setScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;
  const directWhatsAppUrl = buildWhatsAppUrl();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenForPath(null);
    };
    if (mobileOpen) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled || pathname !== '/'
            ? 'border-b border-white/10 bg-[#0B0B0B]/94 backdrop-blur-md'
            : 'border-b border-transparent bg-[#0B0B0B]/35 backdrop-blur-[2px]'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-10">
          {/* Brand Wordmark + Logo + Tagline */}
          <Link
            href="/"
            onClick={() => setOpenForPath(null)}
            className="shrink-0 whitespace-nowrap focus-visible:outline-offset-4"
            aria-label="Pixel & Code — Home"
          >
            <BrandMark size="sm" showTagline />
          </Link>

          {/* Desktop Route Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    active
                      ? 'text-[#F5F5F5]'
                      : 'text-[#A1A1A1] hover:text-[#F5F5F5]'
                  }`}
                >
                  {item.label}
                  {active ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#F5B942]"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Primary Header CTA + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/contact"
              className={`hidden items-center gap-2 border px-4 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 md:inline-flex ${
                isRouteActive(pathname, '/contact')
                  ? 'border-[#F5B942] bg-[#F5B942] text-[#0B0B0B]'
                  : 'border-white/15 bg-transparent text-[#F5F5F5] hover:border-[#F5B942] hover:text-[#F5B942]'
              }`}
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() =>
                setOpenForPath((prev) => (prev === pathname ? null : pathname))
              }
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 bg-[#111111]/80 text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942] md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-fullscreen-menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Professional Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col justify-between overflow-y-auto bg-[#0B0B0B] md:hidden"
          >
            {/* Ambient subtle warm glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 right-0 h-72 w-72 rounded-full bg-[#F5B942]/8 blur-3xl"
            />

            {/* Top Bar inside full-screen menu */}
            <div className="relative flex h-18 shrink-0 items-center justify-between border-b border-white/10 px-4 sm:px-6">
              <Link
                href="/"
                onClick={() => setOpenForPath(null)}
                aria-label="Pixel & Code — Home"
              >
                <BrandMark size="sm" showTagline />
              </Link>

              <button
                type="button"
                onClick={() => setOpenForPath(null)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 bg-[#111111] text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Center: Full-screen editorial page links */}
            <nav
              aria-label="Mobile navigation"
              className="relative flex flex-1 flex-col justify-center px-6 py-8 sm:px-8"
            >
              <p className="mb-4 font-mono text-[11px] tracking-[0.16em] text-[#7A7A7A] uppercase">
                Menu
              </p>

              <div className="divide-y divide-white/10 border-t border-b border-white/10">
                {NAV_ITEMS.map((item, idx) => {
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{
                        duration: 0.28,
                        delay: 0.04 + idx * 0.045,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setOpenForPath(null)}
                        className="group flex min-h-[60px] items-center justify-between py-4 transition-colors"
                      >
                        <div className="flex items-baseline gap-4">
                          <span
                            className={`font-mono text-[12px] tabular-nums ${
                              active ? 'text-[#F5B942]' : 'text-[#666666]'
                            }`}
                          >
                            {item.index}
                          </span>
                          <span
                            className={`font-display text-[28px] leading-none font-semibold tracking-[-0.025em] transition-colors ${
                              active
                                ? 'text-[#F5B942]'
                                : 'text-[#F5F5F5] group-hover:text-[#F5B942]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                        <ArrowRight
                          className={`h-5 w-5 transition-transform duration-200 group-hover:translate-x-1 ${
                            active ? 'text-[#F5B942]' : 'text-[#666666]'
                          }`}
                          aria-hidden="true"
                        />
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </nav>

            {/* Bottom Utility Panel: CTAs + Social Links */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative shrink-0 border-t border-white/10 bg-[#111111] px-6 py-6 sm:px-8"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  href="/contact"
                  onClick={() => setOpenForPath(null)}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 bg-[#F5B942] px-5 py-3 text-[14px] font-semibold text-[#0B0B0B] transition-colors hover:bg-[#F7C966]"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpenForPath(null)}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 border border-[#25D366]/40 bg-[#0B0B0B] px-5 py-3 text-[14px] font-medium text-[#E5E5E5] transition-colors hover:border-[#25D366] hover:text-[#25D366]"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#25D366]"
                    aria-hidden="true"
                  />
                  <span>{STUDIO_CONFIG.whatsappDisplay}</span>
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="font-mono text-[10.5px] tracking-[0.12em] text-[#7A7A7A] uppercase">
                  Connect
                </span>
                <div className="flex flex-wrap items-center gap-4 text-[13px] text-[#D4D4D4]">
                  <a
                    href={STUDIO_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F5B942]"
                  >
                    <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3 w-3 text-[#666666]" aria-hidden="true" />
                  </a>
                  <a
                    href={STUDIO_CONFIG.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F5B942]"
                  >
                    <Facebook className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Facebook</span>
                    <ArrowUpRight className="h-3 w-3 text-[#666666]" aria-hidden="true" />
                  </a>
                  <a
                    href={STUDIO_CONFIG.whatsappChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#25D366]"
                  >
                    <Radio className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                    <span>WA Channel</span>
                    <ArrowUpRight className="h-3 w-3 text-[#666666]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
