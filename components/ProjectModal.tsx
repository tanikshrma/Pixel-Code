'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, FolderOpen, Globe, X } from 'lucide-react';
import type { ProjectItem } from '@/data/projects';
import ProjectVisual from '@/components/ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6 md:p-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden border border-white/15 bg-[#111111]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="flex min-w-0 items-center gap-3 text-[12px] text-[#A1A1A1]">
                <span className="font-mono text-[#F5B942] tabular-nums">
                  {project.index}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{project.category}</span>
                {project.isFelixPlaza && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F5B942]">Felix Plaza Series</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto">
              <div
                className={`relative w-full border-b border-white/10 bg-[#0B0B0B] ${
                  project.isFullPageScreenshot
                    ? 'h-[62vh] max-h-[600px]'
                    : 'aspect-[16/10]'
                }`}
              >
                <ProjectVisual
                  project={project}
                  mode="scrollable"
                  sizes="(max-width: 1024px) 100vw, 896px"
                />
              </div>

              <div className="p-6 md:p-8">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
                  <div className="max-w-xl">
                    <div className="flex items-center gap-2 text-[12px] text-[#A1A1A1]">
                      <Globe className="h-3.5 w-3.5 text-[#F5B942]" aria-hidden="true" />
                      <span className="font-mono">{project.domain}</span>
                    </div>
                    <h3
                      id="project-modal-title"
                      className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F5F5] md:text-3xl"
                    >
                      {project.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.68] text-[#B8B8B8]">
                      {project.overview}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#F5B942] px-5 py-2.5 text-[13px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966]"
                      >
                        <span>View Live Website</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : null}

                    <Link
                      href={`/work/${project.slug}`}
                      onClick={onClose}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-white/20 px-5 py-2.5 text-[13px] font-medium text-[#F5F5F5] whitespace-nowrap transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
                    >
                      <span>Full Case Study</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Deliverables & Focus */}
                <div className="mt-8 grid grid-cols-1 gap-8 border-t border-white/10 pt-6 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <h4 className="text-[12px] font-medium tracking-[0.1em] text-[#A1A1A1] uppercase">
                      Deliverables
                    </h4>
                    <ul className="mt-3 space-y-2 text-[14px] text-[#E5E5E5]">
                      {project.deliverables.map((item) => (
                        <li key={item} className="border-b border-white/8 pb-2 last:border-b-0">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-8">
                    <h4 className="text-[12px] font-medium tracking-[0.1em] text-[#A1A1A1] uppercase">
                      Design &amp; Development Scope
                    </h4>
                    <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.6] text-[#C4C4C4]">
                      {project.focusAreas.map((point) => (
                        <li key={point} className="flex items-start gap-3">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#F5B942]"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Screenshot Drop-in Note (shown only for projects awaiting a real screenshot) */}
                {!project.imageSrc ? (
                  <div className="mt-8 flex items-start gap-3 border border-white/10 bg-[#0B0B0B] p-4 text-[13px] text-[#A1A1A1]">
                    <FolderOpen
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]"
                      aria-hidden="true"
                    />
                    <p>
                      <strong className="font-medium text-[#E5E5E5]">
                        Screenshot Slot:
                      </strong>{' '}
                      To display your raw captured desktop screenshot, drop an image into{' '}
                      <code className="font-mono text-[12px] text-[#F5B942]">
                        {project.screenshotSlotPath}
                      </code>{' '}
                      and update <code className="font-mono text-[12px] text-[#D4D4D4]">imageSrc</code> in{' '}
                      <code className="font-mono text-[12px] text-[#D4D4D4]">data/projects.ts</code>.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
