'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Compass,
  Crown,
  Dog,
  Globe,
  HeartPulse,
  Lock,
  Megaphone,
  Moon,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Tent,
} from 'lucide-react';
import type { ProjectItem } from '@/data/projects';

interface ProjectVisualProps {
  project: ProjectItem;
  priority?: boolean;
  sizes?: string;
  className?: string;
  mode?: 'card' | 'scrollable';
}

export default function ProjectVisual({
  project,
  priority = false,
  sizes = '(max-width: 1024px) 100vw, 33vw',
  className = '',
  mode = 'card',
}: ProjectVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgError = Boolean(project.imageSrc && failedSrc === project.imageSrc);

  // Real website screenshot presentation
  if (project.imageSrc && !imgError) {
    const isFullPage = Boolean(project.isFullPageScreenshot);
    const natW = project.imageWidth ?? 1920;
    const natH = project.imageHeight ?? 1080;

    return (
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden bg-[#111111] ${className}`}
      >
        {/* Browser Chrome Header */}
        <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#141414] px-3.5">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-[#A1A1A1]">
            <Lock className="h-2.5 w-2.5 shrink-0 text-[#F5B942]" aria-hidden="true" />
            <span className="truncate">{project.domain}</span>
          </div>
          <div className="flex shrink-0 items-center">
            {mode === 'scrollable' && isFullPage ? (
              <span className="hidden font-mono text-[10px] tracking-wide text-[#F5B942] sm:inline">
                Scroll page
              </span>
            ) : project.isFelixPlaza ? (
              <span className="font-mono text-[10px] text-[#F5B942]">
                Felix
              </span>
            ) : (
              <Globe className="h-3 w-3 text-[#7A7A7A]" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Interactive Scrollable Browser Viewport (Modal & Case Study Page) */}
        {mode === 'scrollable' ? (
          <div className="relative flex-1 overflow-y-auto overscroll-contain bg-[#0B0B0B]">
            <Image
              key={project.imageSrc}
              src={project.imageSrc}
              alt={`${project.title} full live website screenshot`}
              width={natW}
              height={natH}
              priority={priority}
              sizes={sizes}
              quality={90}
              referrerPolicy="no-referrer"
              onError={() => setFailedSrc(project.imageSrc || null)}
              className="block h-auto w-full"
            />
          </div>
        ) : isFullPage ? (
          /* Card Mode for Tall Full-Page Screenshots: Pixel-exact hero crop + smooth hover scroll */
          <div className="relative flex-1 overflow-hidden bg-[#0B0B0B] [container-type:size]">
            <Image
              key={project.imageSrc}
              src={project.imageSrc}
              alt={`${project.title} live website preview`}
              width={natW}
              height={natH}
              priority={priority}
              sizes={sizes}
              quality={85}
              referrerPolicy="no-referrer"
              onError={() => setFailedSrc(project.imageSrc || null)}
              style={{
                transitionDuration: `${Math.min(
                  18000,
                  Math.max(4200, Math.round((natH / natW) * 2200))
                )}ms`,
              }}
              className="block h-auto w-full translate-y-0 transition-transform ease-in-out will-change-transform group-hover:translate-y-[min(0px,calc(100cqh-100%))] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
            />
            <div className="pointer-events-none absolute right-2.5 bottom-2.5 hidden border border-white/15 bg-[#0B0B0B]/80 px-2 py-0.5 font-mono text-[10px] text-[#E5E5E5] opacity-90 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-0 md:block">
              Hover to scroll
            </div>
          </div>
        ) : (
          <div className="relative flex-1 overflow-hidden bg-[#0B0B0B]">
            <Image
              key={project.imageSrc}
              src={project.imageSrc}
              alt={`${project.title} live website screenshot`}
              fill
              priority={priority}
              sizes={sizes}
              referrerPolicy="no-referrer"
              onError={() => setFailedSrc(project.imageSrc || null)}
              className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          </div>
        )}
      </div>
    );
  }

  // Bespoke, high-fidelity agency website mockup thumbnail
  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden bg-[#111111] ${className}`}
      role="img"
      aria-label={`Website preview for ${project.title}`}
    >
      {/* Browser Chrome Top Bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-b border-white/10 bg-[#141414] px-3.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/25" />
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#A1A1A1]">
          <Lock className="h-2.5 w-2.5 text-[#F5B942]" aria-hidden="true" />
          <span className="truncate max-w-[190px]">{project.domain}</span>
        </div>
        <div className="flex items-center text-[10px] text-[#7A7A7A]">
          <Globe className="h-3 w-3" aria-hidden="true" />
        </div>
      </div>

      {/* Website Viewport Simulation */}
      <div className="relative flex-1 overflow-hidden transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
        {renderWebsiteMockup(project)}

        {/* Subtle Bottom Scrim for Visual Grounding */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/60 to-transparent" />
      </div>
    </div>
  );
}

function renderWebsiteMockup(project: ProjectItem) {
  switch (project.visualTheme) {
    case 'felix-paris':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#060B1E] via-[#091536] to-[#040816] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(245,185,66,0.22),transparent_55%)]" />
          {/* Mini website navbar */}
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#F5B942]">PARIS LIGHTS</span>
            <span className="text-[#A1A1A1]">Felix Plaza · Festive</span>
          </div>
          {/* Mini hero content */}
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-[#F5B942]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>CHRISTMAS ILLUMINATIONS</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Paris Lights Christmas Nights
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#B0BBD8]">
              European festival lights, holiday winter displays &amp; visitor access.
            </p>
          </div>
          {/* Mini website action */}
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#F5B942]/40 bg-[#F5B942]/10 px-2.5 py-1 text-[10px] font-medium text-[#F5B942]">
              Book Entry Pass
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">felix plaza</span>
          </div>
        </div>
      );

    case 'felix-doggie':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1C0909] via-[#2A1010] to-[#120606] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(226,82,65,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#E25241]">DOGGIE BAZAAR</span>
            <span className="text-[#A1A1A1]">Felix Plaza Edition</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#E25241]">
              <Dog className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PET CARNIVAL &amp; CONTESTS</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Christmas Doggie Bazaar
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#D8B4B0]">
              Pet registration, vendor showcases, games &amp; Christmas holiday treats.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#E25241]/40 bg-[#E25241]/10 px-2.5 py-1 text-[10px] font-medium text-[#E25241]">
              Register Pet
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">felix plaza</span>
          </div>
        </div>
      );

    case 'felix-carnival':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#08151D] via-[#0E2330] to-[#060D12] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(56,178,172,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#38B2AC]">CHRISTMAS CARNIVAL</span>
            <span className="text-[#A1A1A1]">Winter Wonder</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#38B2AC]">
              <Tent className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WINTER SPECTACULAR</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              The Grand Christmas Carnival
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#B0D3D8]">
              Attractions, live performance lineup, food stalls &amp; holiday tickets.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#38B2AC]/40 bg-[#38B2AC]/10 px-2.5 py-1 text-[10px] font-medium text-[#38B2AC]">
              Get Tickets
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">felix plaza</span>
          </div>
        </div>
      );

    case 'felix-dandiya':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#160624] via-[#2A0C42] to-[#100319] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(245,158,11,0.28),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#F59E0B]">DANDIYA FESTIVAL</span>
            <span className="text-[#A1A1A1]">Navratri Utsav</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#F59E0B]">
              <Music className="h-3.5 w-3.5" aria-hidden="true" />
              <span>9 NIGHTS OF GARBA</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Felix Plaza Dandiya Festival
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#D2BFDB]">
              Live folk orchestras, celebrity artists, passes &amp; festival passes.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-1 text-[10px] font-medium text-[#F59E0B]">
              Book Passes
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">felix plaza</span>
          </div>
        </div>
      );

    case 'felix-raas':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1C0624] via-[#33083F] to-[#120317] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(236,72,153,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#EC4899]">RAAS RHYTHM</span>
            <span className="text-[#A1A1A1]">Garba &amp; Beats</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#EC4899]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>DANCE FESTIVAL REGISTRATION</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Raas Rhythm: Feel The Beat
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#D9B8DE]">
              High-energy garba nights with seamless attendee passes &amp; schedules.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#EC4899]/40 bg-[#EC4899]/10 px-2.5 py-1 text-[10px] font-medium text-[#EC4899]">
              Instant Registration
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">felix plaza</span>
          </div>
        </div>
      );

    case 'marichi':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#061A18] via-[#0A2926] to-[#041210] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(13,148,136,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#0D9488]">MARICHI HEALTHCARE</span>
            <span className="text-[#A1A1A1]">Clinical Care</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#0D9488]">
              <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
              <span>DIAGNOSTICS &amp; WELLNESS</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Modern Clinical Healthcare
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#B0CDC9]">
              Diagnostic packages, doctor appointments &amp; wellness store.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#0D9488]/40 bg-[#0D9488]/10 px-2.5 py-1 text-[10px] font-medium text-[#0D9488]">
              Book Consultation
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">verified care</span>
          </div>
        </div>
      );

    case 'koastal-club':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#080B1A] via-[#0E1533] to-[#060812] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(59,130,246,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#3B82F6]">KOASTAL ART CLUB</span>
            <span className="text-[#A1A1A1]">Creative Collective</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#3B82F6]">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CONTEMPORARY ARTS &amp; RESIDENCIES</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Koastal Creative Community
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#B4C2E0]">
              Artist portfolios, exhibition viewing rooms, studio retreats &amp; dialog.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-2.5 py-1 text-[10px] font-medium text-[#3B82F6]">
              View Exhibitions
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">artist hub</span>
          </div>
        </div>
      );

    case 'koastal-zostel':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#200E08] via-[#33180D] to-[#120704] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(249,115,22,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#F97316]">KOASTAL × ZOSTEL</span>
            <span className="text-[#A1A1A1]">Residency</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#F97316]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>COASTAL ART RETREAT</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Where Coast Meets Canvas
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#DDC0B5]">
              Collaborative art residency, coastal backpacking stay &amp; workshops.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#F97316]/40 bg-[#F97316]/10 px-2.5 py-1 text-[10px] font-medium text-[#F97316]">
              Apply For Retreat
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">coastal trip</span>
          </div>
        </div>
      );

    case 'jj-singh':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#081224] via-[#0E203E] to-[#050A14] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(37,99,235,0.28),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#60A5FA]">J.J. SINGH</span>
            <span className="text-[#A1A1A1]">Leadership Portal</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#60A5FA]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CIVIC INITIATIVES &amp; PUBLIC SERVICE</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Leadership Rooted In Action
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#B7C7E0]">
              Constituent outreach, development projects &amp; transparent governance.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#2563EB]/40 bg-[#2563EB]/10 px-2.5 py-1 text-[10px] font-medium text-[#60A5FA]">
              Constituent Connect
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">civic leadership</span>
          </div>
        </div>
      );

    case 'lakish':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#061726] via-[#0A263D] to-[#040E17] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(2,132,199,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#38BDF8]">LAKISH 2026</span>
            <span className="text-[#A1A1A1]">Civic Campaign</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#38BDF8]">
              <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>MANIFESTO &amp; GRASSROOTS</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              A Voice For Progress &amp; Action
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#B0CCE0]">
              Community manifesto pillars, voter outreach &amp; volunteer mobilization.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#0284C7]/40 bg-[#0284C7]/10 px-2.5 py-1 text-[10px] font-medium text-[#38BDF8]">
              Read Manifesto
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">volunteer</span>
          </div>
        </div>
      );

    case 'jyotish-now':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#0E0B1A] via-[#1A1430] to-[#090712] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_25%,rgba(245,185,66,0.22),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#F5B942]">JYOTISH NOW</span>
            <span className="text-[#A1A1A1]">Vedic Astrology</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#F5B942]">
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>KUNDLI &amp; PLANETARY GUIDANCE</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              Vedic Wisdom For Decisions
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#D2C5DF]">
              Birth chart analysis, horoscope forecasts &amp; 1-on-1 consultations.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#F5B942]/40 bg-[#F5B942]/10 px-2.5 py-1 text-[10px] font-medium text-[#F5B942]">
              Generate Kundli
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">vedic portal</span>
          </div>
        </div>
      );

    case 'royal-haveli':
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1A1308] via-[#2D210D] to-[#100C04] p-5 text-[#F5F5F5]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(234,179,8,0.25),transparent_55%)]" />
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#EAB308]">ROYAL HAVELI</span>
            <span className="text-[#A1A1A1]">Fine Dining</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#EAB308]">
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>HERITAGE INDIAN DINING &amp; BANQUETS</span>
            </div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              The Grandeur of Royal Dining
            </p>
            <p className="line-clamp-2 text-[11px] leading-relaxed text-[#DED0B5]">
              Authentic royal cuisine, interactive multi-course menu &amp; reservations.
            </p>
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#EAB308]/40 bg-[#EAB308]/10 px-2.5 py-1 text-[10px] font-medium text-[#EAB308]">
              Reserve Table
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">hospitality</span>
          </div>
        </div>
      );

    default:
      return (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#121215] via-[#16161B] to-[#0B0B0D] p-5 text-[#F5F5F5]">
          <div className="relative flex items-center justify-between border-b border-white/10 pb-2 text-[10px]">
            <span className="font-display font-bold tracking-wider text-[#F5B942]">
              {project.clientBrand || 'PIXEL & CODE'}
            </span>
            <span className="text-[#A1A1A1]">{project.filterGroup || project.category}</span>
          </div>
          <div className="relative my-auto space-y-2 py-3">
            <p className="font-display text-lg font-bold leading-tight tracking-tight text-[#FFFFFF]">
              {project.title}
            </p>
            {project.shortDescription ? (
              <p className="line-clamp-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                {project.shortDescription}
              </p>
            ) : null}
          </div>
          <div className="relative flex items-center justify-between pt-2">
            <span className="border border-[#F5B942]/40 bg-[#F5B942]/10 px-2.5 py-1 text-[10px] font-medium text-[#F5B942]">
              View Project
            </span>
            <span className="font-mono text-[10px] text-[#A1A1A1]">
              {project.domain || project.index}
            </span>
          </div>
        </div>
      );
  }
}
