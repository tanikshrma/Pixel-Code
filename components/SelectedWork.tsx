'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ExternalLink, Sparkles } from 'lucide-react';
import {
  PROJECT_FILTERS,
  PROJECTS,
  type ProjectFilterGroup,
  type ProjectItem,
} from '@/data/projects';
import ProjectVisual from '@/components/ProjectVisual';
import ProjectModal from '@/components/ProjectModal';
import Reveal from '@/components/Reveal';

interface SelectedWorkProps {
  showHeaderLink?: boolean;
  sectionId?: string;
}

export default function SelectedWork({
  showHeaderLink = true,
  sectionId = 'work',
}: SelectedWorkProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterGroup>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const filteredProjects =
    activeFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.filterGroup === activeFilter);

  const isFelixFiltered = activeFilter === 'Event & Campaign';

  return (
    <section
      id={sectionId}
      aria-labelledby="selected-work-heading"
      className="relative border-t border-white/10 bg-[#0B0B0B] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section Heading Row */}
        <Reveal>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
                <span>Our Work</span>
              </div>
              <h2
                id="selected-work-heading"
                className="font-display text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
              >
                Selected Work
              </h2>
              <p className="mt-4 max-w-xl text-[16px] leading-[1.65] text-[#A1A1A1]">
                A curated showcase of {PROJECTS.length} website projects designed and developed
                by Pixel &amp; Code. Explore event campaigns, e-commerce &amp; healthcare,
                art communities, political portals, astrology, and luxury dining.
              </p>
            </div>

            {showHeaderLink ? (
              <Link
                href="/work"
                className="inline-flex w-fit items-center gap-2 border-b border-[#F5B942]/60 pb-1.5 text-[14px] font-medium text-[#F5F5F5] whitespace-nowrap transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
              >
                <span>View Full Portfolio Directory</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </Reveal>

        {/* Interactive Filter Tabs */}
        <Reveal delay={0.08}>
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="mt-10 flex flex-wrap items-center gap-2 border-b border-white/10 pb-5"
          >
            {PROJECT_FILTERS.map((item) => {
              const isActive = activeFilter === item.group;
              return (
                <button
                  key={item.group}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(item.group)}
                  className={`min-h-[40px] cursor-pointer border px-4 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? 'border-[#F5B942] bg-[#F5B942] text-[#0B0B0B]'
                      : 'border-white/12 bg-transparent text-[#A1A1A1] hover:border-white/30 hover:text-[#F5F5F5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Cohesive Felix Plaza Series Callout Banner (shown on All or Event & Campaign) */}
        {(activeFilter === 'All' || isFelixFiltered) && (
          <Reveal delay={0.12} className="mt-8">
            <div className="relative overflow-hidden border border-[#F5B942]/30 bg-gradient-to-r from-[#14120A] via-[#121212] to-[#14120A] p-5 sm:p-6 lg:p-7">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#F5B942]/40 bg-[#F5B942]/10 text-[#F5B942]">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-[#F5B942] uppercase">
                      <span>Featured Client Suite</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {PROJECTS.filter((p) => p.isFelixPlaza).length} Campaign Websites
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#F5F5F5] lg:text-xl">
                      Felix Plaza — Events &amp; Campaign Landing Pages
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-[#A1A1A1]">
                      Pixel &amp; Code engineered a complete family of event and festival portals for Felix Plaza,
                      handling high-volume registrations, live schedules, and visitor pass booking.
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[12px] font-medium text-[#D4D4D4]">
                    {PROJECTS.filter((p) => p.isFelixPlaza).length} Campaign Pages
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        {/* Clean, Modern, Agency-Style Portfolio Grid */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, idx) => (
            <motion.article
              key={project.slug}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.45,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col border border-white/10 bg-[#111111] transition-[border-color,transform] duration-300 hover:border-white/25 hover:-translate-y-0.5"
            >
              {/* Card Header & Preview Visual */}
              <div className="relative">
                {/* Visual Thumbnail / Browser Preview */}
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Preview ${project.title} details`}
                  className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-white/10 text-left"
                >
                  <ProjectVisual
                    project={project}
                    priority={idx < 3}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </button>

                {/* Cohesive Sub-badge for Felix Plaza mockup previews */}
                {project.isFelixPlaza && !project.imageSrc && (
                  <div className="absolute top-9 right-3 z-10 border border-[#F5B942]/40 bg-[#0B0B0B]/85 px-2 py-0.5 text-[10px] font-mono tracking-tight text-[#F5B942] backdrop-blur-sm">
                    Felix Plaza Series
                  </div>
                )}
              </div>

              {/* Project Card Content */}
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  {/* Category & Index */}
                  <div className="flex items-center justify-between gap-3 text-[12px] text-[#A1A1A1]">
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-mono text-[#F5B942] tabular-nums">
                        {project.index}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{project.category}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-[#7A7A7A]">
                      {project.clientBrand}
                    </span>
                  </div>

                  {/* Project Name */}
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#F5F5F5]">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="cursor-pointer text-left transition-colors hover:text-[#F5B942]"
                    >
                      {project.title}
                    </button>
                  </h3>

                  {/* Short Professional Description */}
                  <p className="mt-2 text-[14px] leading-[1.62] text-[#A1A1A1]">
                    {project.shortDescription}
                  </p>
                </div>

                {/* Actions: View Live Website + Modal/Case Study */}
                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Primary Action: View Live Website (when URL available) or View Preview */}
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-2 bg-[#F5B942] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                        aria-label={`View live website for ${project.title} (opens in a new tab)`}
                      >
                        <span>View Live Website</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 bg-[#F5B942] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                      >
                        <span>Explore Showcase</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}

                    {/* Secondary Action: Modal Quick View */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="cursor-pointer text-[12.5px] font-medium text-[#A1A1A1] whitespace-nowrap transition-colors hover:text-[#F5F5F5]"
                      >
                        Quick View
                      </button>

                      <span aria-hidden="true" className="text-white/20">
                        /
                      </span>

                      <Link
                        href={`/work/${project.slug}`}
                        className="text-[12.5px] text-[#7A7A7A] whitespace-nowrap transition-colors hover:text-[#F5B942]"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Bottom Portfolio Summary */}
        <Reveal delay={0.1}>
          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-[#A1A1A1] sm:flex-row sm:items-center">
            <p className="flex items-center gap-2">
              <ExternalLink className="h-3.5 w-3.5 text-[#F5B942]" aria-hidden="true" />
              <span>
                All {PROJECTS.length} projects are real client builds. Click &ldquo;View Live Website&rdquo; to open live deployments in a new tab.
              </span>
            </p>
            {showHeaderLink ? (
              <Link
                href="/work"
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#F5B942] whitespace-nowrap transition-colors hover:text-[#F7C966]"
              >
                <span>Browse Dedicated Work Directory</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </Reveal>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
