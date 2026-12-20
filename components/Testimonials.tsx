'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { PROJECTS } from '@/data/projects';
import { TESTIMONIALS } from '@/data/studio';
import Reveal from '@/components/Reveal';

export default function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = TESTIMONIALS[activeIndex];

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="border-t border-white/10 bg-[#111111] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
              <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
              <span>Client Feedback</span>
            </div>
            <h2
              id="testimonials-heading"
              className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
            >
              What Clients Say
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-[1.68] text-[#A1A1A1]">
              We never publish fabricated reviews or stock avatars. These
              reusable cards are ready to display genuine client feedback as
              each project wraps up.
            </p>

            {/* Carousel Controls */}
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous testimonial placeholder"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next testimonial placeholder"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="ml-2 font-mono text-[12px] text-[#A1A1A1] tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(TESTIMONIALS.length).padStart(2, '0')}
              </span>
            </div>
          </Reveal>

          {/* Editable Testimonial Card */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="border border-white/10 bg-[#0B0B0B] p-8 md:p-10">
              <div className="flex items-center justify-between gap-4">
                <Quote
                  className="h-7 w-7 text-[#F5B942]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                {current.isPlaceholder ? (
                  <span className="text-[11px] font-medium tracking-[0.08em] text-[#A1A1A1] uppercase">
                    Editable Placeholder
                  </span>
                ) : null}
              </div>

              <div className="mt-6 min-h-[140px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <blockquote className="text-[17px] leading-[1.7] text-[#D9D9D9] italic md:text-[19px]">
                      &ldquo;{current.quote}&rdquo;
                    </blockquote>
                    <div className="mt-7 border-t border-white/10 pt-5">
                      <p className="font-display text-[15px] font-semibold text-[#F5F5F5]">
                        {current.authorLabel}
                      </p>
                      <p className="mt-1 text-[13px] text-[#A1A1A1]">
                        {current.roleLabel} · {current.projectLabel}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Minimal Real Project Brand Index */}
        <div className="mt-16 border-t border-white/10 pt-10">
          <p className="mb-6 text-[11px] font-medium tracking-[0.14em] text-[#7A7A7A] uppercase">
            Selected Projects Crafted For
          </p>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {PROJECTS.map((project) =>
              project.liveUrl ? (
                <a
                  key={project.slug}
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Visit ${project.title} (${project.domain})`}
                  className="block truncate font-display text-[14px] font-medium tracking-tight text-[#A1A1A1] transition-colors hover:text-[#F5B942]"
                >
                  {project.title}
                </a>
              ) : (
                <span
                  key={project.slug}
                  className="block truncate font-display text-[14px] font-medium tracking-tight text-[#A1A1A1]"
                >
                  {project.title}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
