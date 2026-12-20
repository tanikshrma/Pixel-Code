import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { buildWhatsAppUrl, STUDIO_CONFIG } from '@/lib/studio-config';

const FOOTER_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'Our Work', href: '/#work' },
  { label: 'Services', href: '/#services' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
];

export default function Footer() {
  const whatsappUrl = buildWhatsAppUrl();

  return (
    <footer className="border-t border-white/10 bg-[#0B0B0B]">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-28 sm:px-6 sm:pb-16 lg:px-10 lg:py-14">
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
          <Link href="/" aria-label="Pixel & Code — Home">
            <BrandMark showTagline />
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13.5px] text-[#A1A1A1]"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="transition-colors hover:text-[#F5F5F5]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-5 text-[13.5px] text-[#A1A1A1]">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-[13px] text-[#E5E5E5] transition-colors hover:text-[#25D366] tabular-nums"
            >
              <MessageCircle
                className="h-4 w-4 text-[#25D366]"
                aria-hidden="true"
              />
              <span>{STUDIO_CONFIG.whatsappDisplay}</span>
            </a>

            {STUDIO_CONFIG.instagramUrl ? (
              <a
                href={STUDIO_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F5B942]"
              >
                Instagram
              </a>
            ) : null}

            {STUDIO_CONFIG.linkedinUrl ? (
              <a
                href={STUDIO_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F5B942]"
              >
                LinkedIn
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[12.5px] text-[#7A7A7A] sm:flex-row sm:items-center">
          <p>
            &copy; {STUDIO_CONFIG.copyrightYear} {STUDIO_CONFIG.name}. All
            Rights Reserved.
          </p>
          <p>{STUDIO_CONFIG.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
