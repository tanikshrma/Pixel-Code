import Link from 'next/link';
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Mail,
} from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { STUDIO_CONFIG } from '@/lib/studio-config';

const FOOTER_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'My Work', href: '/work' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    href: STUDIO_CONFIG.instagramUrl,
    icon: Instagram,
    hoverClass: 'hover:border-[#F5B942]/60 hover:text-[#F5B942]',
  },
  {
    label: 'Facebook',
    href: STUDIO_CONFIG.facebookUrl,
    icon: Facebook,
    hoverClass: 'hover:border-[#F5B942]/60 hover:text-[#F5B942]',
  },
  {
    label: 'Email Me',
    href: `mailto:${STUDIO_CONFIG.email}`,
    icon: Mail,
    hoverClass: 'hover:border-[#F5B942]/60 hover:text-[#F5B942]',
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0B0B0B]">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-28 sm:px-6 sm:pb-16 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" aria-label="Pixel & Code — Home" className="inline-flex">
              <BrandMark showTagline />
            </Link>
            <p className="mt-5 max-w-sm text-[14px] leading-[1.7] text-[#A1A1A1]">
              Personal portfolio &amp; creative brand of Tanik Sharma, Independent
              Website Designer &amp; Developer building custom, responsive websites
              for businesses, brands, and individuals.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={STUDIO_CONFIG.whatsappChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat on WhatsApp at ${STUDIO_CONFIG.phoneDisplay}`}
                className="inline-flex min-h-[42px] items-center gap-2.5 border border-white/15 bg-[#111111] px-4 py-2 font-mono text-[13px] text-[#E5E5E5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942] tabular-nums"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 text-[#F5B942]" />
                <span>WhatsApp · {STUDIO_CONFIG.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${STUDIO_CONFIG.email}`}
                className="inline-flex min-h-[42px] items-center gap-2.5 border border-white/15 bg-[#111111] px-4 py-2 text-[13px] text-[#E5E5E5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
              >
                <Mail
                  className="h-3.5 w-3.5 text-[#F5B942]"
                  aria-hidden="true"
                />
                <span>{STUDIO_CONFIG.email}</span>
              </a>
            </div>
          </div>

          {/* Pages Column */}
          <div className="md:col-span-3">
            <h2 className="font-mono text-[11px] tracking-[0.14em] text-[#7A7A7A] uppercase">
              Pages
            </h2>
            <nav
              aria-label="Footer navigation"
              className="mt-4 flex flex-col gap-2.5 text-[14px] text-[#A1A1A1]"
            >
              {FOOTER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="w-fit transition-colors hover:text-[#F5B942]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Social & Community Column */}
          <div className="md:col-span-4">
            <h2 className="font-mono text-[11px] tracking-[0.14em] text-[#7A7A7A] uppercase">
              Follow &amp; Connect
            </h2>
            <div className="mt-4 flex flex-col gap-2.5">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className={`group flex min-h-[44px] items-center justify-between border border-white/10 bg-[#111111] px-4 py-2.5 text-[13.5px] font-medium text-[#E5E5E5] transition-colors ${social.hoverClass}`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0 text-[#F5B942]" aria-hidden="true" />
                      <span>{social.label}</span>
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[#7A7A7A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[12.5px] text-[#7A7A7A] sm:flex-row sm:items-center">
          <p>
            &copy; {STUDIO_CONFIG.copyrightYear} {STUDIO_CONFIG.name} by Tanik
            Sharma. All Rights Reserved.
          </p>
          <p>{STUDIO_CONFIG.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
