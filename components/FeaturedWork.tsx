'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '@/data/projects';
import ProjectVisual from '@/components/ProjectVisual';
import Reveal from '@/components/Reveal';

const FEATURED_SLUGS = [
  'marichi-healthcare',
  'koastal-art-club',
  'royal-haveli',
  'paris-lights-christmas-nights',
  'jj-singh-politician',
  'jyotish-now',
];

const STATIC_SLUGS = new Set(PROJECTS.map((p) => p.slug));

interface FeaturedWorkProps {
  initialProjects?: ProjectItem[];
}

export default function FeaturedWork({
  initialProjects = PROJECTS,
}: FeaturedWorkProps) {
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);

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

  const featured = useMemo(() => {
    const newCmsProjects = projects.filter((p) => !STATIC_SLUGS.has(p.slug));
    const defaultHighlights = FEATURED_SLUGS.map((slug) =>
      projects.find((p) => p.slug === slug)
    ).filter((p): p is ProjectItem => Boolean(p));

    return [...newCmsProjects, ...defaultHighlights].slice(0, 6);
  }, [projects]);

  return (
    <section
      aria-labelledby="featured-work-heading"
      className="border-t border-white/10 bg-[#0B0B0B] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
                <span>Featured Projects</span>
              </div>
              <h2
                id="featured-work-heading"
                className="font-display text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
              >
                Selected Highlights
              </h2>
              <p className="mt-4 max-w-xl text-[16px] leading-[1.65] text-[#A1A1A1]">
                A glimpse across e-commerce, art communities, hospitality,
                event campaigns, civic portals, and spiritual platforms.
              </p>
            </div>

            <Link
              href="/work"
              className="inline-flex w-fit items-center gap-2 border-b border-[#F5B942]/60 pb-1.5 text-[14px] font-medium text-[#F5F5F5] whitespace-nowrap transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
            >
              <span>View All {projects.length} Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((project, idx) => (
            <motion.article
              key={project.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.45,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col border border-white/10 bg-[#111111] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/25"
            >
              <Link
                href={`/work/${project.slug}`}
                aria-label={`View case study for ${project.title}`}
                className="relative block aspect-[16/10] w-full overflow-hidden border-b border-white/10"
              >
                <ProjectVisual
                  project={project}
                  priority={idx < 3}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-center justify-between gap-3 text-[12px] text-[#A1A1A1]">
                    <span className="truncate">{project.category}</span>
                    <span className="shrink-0 font-mono text-[11px] text-[#F5B942] tabular-nums">
                      {project.index}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-[#F5F5F5]">
                    <Link
                      href={`/work/${project.slug}`}
                      className="transition-colors hover:text-[#F5B942]"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.62] text-[#A1A1A1]">
                    {project.shortDescription}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-2 bg-[#F5B942] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                    >
                      <span>View Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={`/work/${project.slug}`}
                      className="inline-flex min-h-[38px] items-center gap-2 bg-[#F5B942] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                    >
                      <span>View Project</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}

                  <Link
                    href={`/work/${project.slug}`}
                    className="text-[12.5px] font-medium text-[#A1A1A1] whitespace-nowrap transition-colors hover:text-[#F5B942]"
                  >
                    Case Study
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
