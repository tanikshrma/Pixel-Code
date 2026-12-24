'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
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
  initialProjects?: ProjectItem[];
}

const FILTER_DISPLAY_BASE: { prefix: string; group: ProjectFilterGroup }[] = [
  { prefix: 'All Projects', group: 'All' },
  { prefix: 'Felix Plaza Events', group: 'Event & Campaign' },
  { prefix: 'Art & Community', group: 'Art & Community' },
  { prefix: 'Political & Personal', group: 'Political & Personal' },
  { prefix: 'Healthcare & E-com', group: 'Healthcare & E-com' },
  { prefix: 'Restaurant & Hospitality', group: 'Restaurant & Hospitality' },
  { prefix: 'Astrology & Spiritual', group: 'Astrology & Spiritual' },
];

export default function SelectedWork({
  showHeaderLink = true,
  sectionId = 'work',
  initialProjects = PROJECTS,
}: SelectedWorkProps) {
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [activeFilter, setActiveFilter] = useState<ProjectFilterGroup>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  useEffect(() => {
    let ignore = false;
    fetch('/api/cms/projects', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; projects?: ProjectItem[] } | null) => {
        if (!ignore && data?.ok && Array.isArray(data.projects) && data.projects.length > 0) {
          setProjects(data.projects);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const filters = useMemo(() => {
    if (projects.length === 0) return PROJECT_FILTERS;
    return FILTER_DISPLAY_BASE.map((item) => {
      const count =
        item.group === 'All'
          ? projects.length
          : projects.filter(
              (p) => p.filterGroup === item.group || p.category === item.group
            ).length;
      return {
        label: `${item.prefix} (${count})`,
        group: item.group,
      };
    });
  }, [projects]);

  const filteredProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter(
          (project) =>
            project.filterGroup === activeFilter ||
            project.category === activeFilter
        );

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
                <span>My Work</span>
              </div>
              <h2
                id="selected-work-heading"
                className="font-display text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
              >
                Selected Work
              </h2>
              <p className="mt-4 max-w-xl text-[16px] leading-[1.65] text-[#A1A1A1]">
                A curated portfolio of {projects.length} website projects
                personally designed and developed by Tanik Sharma under Pixel
                &amp; Code. Explore event campaigns, e-commerce &amp; healthcare,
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
            {filters.map((item) => {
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
                        <span>View Project</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 bg-[#F5B942] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                      >
                        <span>View Project</span>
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
                All {projects.length} projects are live website builds. Click &ldquo;View Project&rdquo; to open live deployments in a new tab.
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
