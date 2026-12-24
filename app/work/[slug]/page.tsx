import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FolderOpen,
  Globe,
} from 'lucide-react';
import { PROJECTS } from '@/data/projects';
import { getPublishedProjects } from '@/lib/public-projects';
import Navbar from '@/components/Navbar';
import ProjectVisual from '@/components/ProjectVisual';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getPublishedProjects();
  const project = projects.find((item) => item.slug === slug);
  if (!project) {
    return { title: 'Project Not Found — Pixel & Code' };
  }
  const title = `${project.title} — Pixel & Code`;
  const canonicalPath = `/work/${project.slug}`;
  return {
    title,
    description: project.shortDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description: project.shortDescription,
      url: canonicalPath,
      type: 'article',
      ...(project.imageSrc
        ? {
            images: [
              {
                url: project.imageSrc,
                alt: `${project.title} website showcase by Pixel & Code`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: project.shortDescription,
      ...(project.imageSrc ? { images: [project.imageSrc] } : {}),
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;
  const projects = await getPublishedProjects();
  const currentIndex = projects.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) notFound();

  const project = projects[currentIndex];
  const prevProject =
    projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main className="pt-28 pb-20 lg:pt-32 lg:pb-28">
        <article className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
          {/* Breadcrumb */}
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#A1A1A1] transition-colors hover:text-[#F5B942]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Projects</span>
          </Link>

          {/* Header */}
          <div className="mt-8 flex flex-col justify-between gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 text-[12px] text-[#A1A1A1]">
                <span className="font-mono text-[#F5B942] tabular-nums">
                  {project.index}
                </span>
                <span aria-hidden="true">·</span>
                <span>{project.category}</span>
                {project.isFelixPlaza && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F5B942]">Felix Plaza Series</span>
                  </>
                )}
              </div>
              <h1 className="mt-4 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F5F5F5]">
                {project.title}
              </h1>
              <p className="mt-5 max-w-2xl text-[17px] leading-[1.68] text-[#B3B3B3]">
                {project.shortDescription}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-fit shrink-0 items-center gap-2 bg-[#F5B942] px-6 py-3 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                >
                  <span>Visit Live Website</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1A1]">
                <Globe className="h-3 w-3 text-[#F5B942]" aria-hidden="true" />
                <span>{project.domain}</span>
              </span>
            </div>
          </div>

          {/* Primary Showcase Visual */}
          <div
            className={`group mt-10 w-full overflow-hidden border border-white/10 bg-[#111111] ${
              project.isFullPageScreenshot
                ? 'h-[72vh] max-h-[760px]'
                : 'aspect-[16/10]'
            }`}
          >
            <ProjectVisual
              project={project}
              mode={project.isFullPageScreenshot ? 'scrollable' : 'card'}
              priority
              sizes="(max-width: 1152px) 100vw, 1152px"
            />
          </div>

          {project.isFullPageScreenshot ? (
            <p className="mt-3 text-right font-mono text-[11px] text-[#A1A1A1]">
              Full-page capture — scroll inside the preview frame to inspect the complete website.
            </p>
          ) : null}

          {/* Screenshot Slot Guide (hidden when a real screenshot is active) */}
          {!project.imageSrc ? (
            <div className="mt-5 flex items-start gap-3 border border-white/10 bg-[#111111] p-4 text-[13px] text-[#A1A1A1]">
              <FolderOpen
                className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]"
                aria-hidden="true"
              />
              <p>
                <strong className="font-medium text-[#E5E5E5]">
                  Custom Screenshot Slot:
                </strong>{' '}
                To replace this preview with your raw live website screenshot, save your screenshot at{' '}
                <code className="font-mono text-[12px] text-[#F5B942]">
                  {project.screenshotSlotPath}
                </code>{' '}
                and set{' '}
                <code className="font-mono text-[12px] text-[#D4D4D4]">
                  imageSrc
                </code>{' '}
                in <code className="font-mono text-[12px] text-[#D4D4D4]">data/projects.ts</code>.
              </p>
            </div>
          ) : null}

          {/* Narrative & Deliverables */}
          <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
                Project Overview
              </h2>
              <p className="mt-4 text-[16px] leading-[1.75] text-[#B8B8B8]">
                {project.overview}
              </p>

              <h3 className="mt-10 font-display text-xl font-semibold tracking-tight text-[#F5F5F5]">
                Key Focus Areas
              </h3>
              <ul className="mt-4 space-y-3 text-[15px] leading-[1.68] text-[#C4C4C4]">
                {project.focusAreas.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[#F5B942]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="border-t border-white/10 pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <div>
                <h2 className="text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                  Client &amp; Category
                </h2>
                <p className="mt-2 text-[15px] text-[#F5F5F5]">
                  {project.clientBrand} · {project.category}
                </p>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <h2 className="text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                  Deliverables
                </h2>
                <ul className="mt-3 space-y-2 text-[15px] text-[#E5E5E5]">
                  {project.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-10 border-t border-white/10 pt-6">
                <p className="text-[14px] leading-[1.65] text-[#A1A1A1]">
                  Need a similar website built for your brand or event? Let&apos;s discuss your timeline and scope.
                </p>
                <Link
                  href="/contact"
                  className="mt-5 inline-flex min-h-[46px] items-center gap-2 border border-white/20 px-5 py-2.5 text-[13.5px] font-medium text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>

          {/* Previous / Next Navigation */}
          <nav
            aria-label="Project navigation"
            className="mt-20 grid grid-cols-1 gap-6 border-t border-white/10 pt-10 sm:grid-cols-2"
          >
            <Link
              href={`/work/${prevProject.slug}`}
              className="group border border-white/10 bg-[#111111] p-6 transition-colors hover:border-[#F5B942]/60"
            >
              <span className="inline-flex items-center gap-2 text-[12px] text-[#A1A1A1]">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous Project</span>
              </span>
              <p className="mt-2 font-display text-xl font-semibold text-[#F5F5F5] transition-colors group-hover:text-[#F5B942]">
                {prevProject.title}
              </p>
            </Link>

            <Link
              href={`/work/${nextProject.slug}`}
              className="group border border-white/10 bg-[#111111] p-6 text-left transition-colors hover:border-[#F5B942]/60 sm:text-right"
            >
              <span className="inline-flex items-center gap-2 text-[12px] text-[#A1A1A1]">
                <span>Next Project</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <p className="mt-2 font-display text-xl font-semibold text-[#F5F5F5] transition-colors group-hover:text-[#F5B942]">
                {nextProject.title}
              </p>
            </Link>
          </nav>
        </article>
      </main>
      <Footer />
    </div>
  );
}
