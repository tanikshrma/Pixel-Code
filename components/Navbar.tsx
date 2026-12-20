'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import BrandMark from '@/components/BrandMark';

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Our Work', href: '/work' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || mobileOpen || pathname !== '/'
          ? 'border-b border-white/10 bg-[#0B0B0B]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-[#0B0B0B]/30 backdrop-blur-[2px]'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-10">
        {/* Brand Wordmark */}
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

        {/* Primary Header CTA + Mobile Toggle */}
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
            onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
            className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942] md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-white/10 bg-[#0B0B0B] md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-7xl flex-col px-4 py-6 sm:px-6"
            >
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpenForPath(null)}
                    className={`flex items-center justify-between border-b border-white/10 py-4 text-lg font-medium transition-colors ${
                      active ? 'text-[#F5B942]' : 'text-[#F5F5F5]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className={`h-4 w-4 ${active ? 'text-[#F5B942]' : 'text-[#A1A1A1]'}`}
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}

              <Link
                href="/contact"
                onClick={() => setOpenForPath(null)}
                className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#F5B942] px-6 py-3 text-sm font-semibold text-[#0B0B0B] transition-colors hover:bg-[#F7C966]"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
