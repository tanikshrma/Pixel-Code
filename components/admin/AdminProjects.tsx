'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  ExternalLink,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { CmsProject } from '@/lib/cms';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  ConfirmDeleteButton,
  INPUT_CLASS,
  LABEL_CLASS,
  SURFACE_CLASS,
  ToggleSwitch,
} from './AdminPrimitives';

interface AdminProjectsProps {
  projects: CmsProject[];
  onSaveProject: (project: CmsProject) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

interface MediaOption {
  name: string;
  path: string;
}

export default function AdminProjects({
  projects,
  onSaveProject,
  onDeleteProject,
}: AdminProjectsProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editing, setEditing] = useState<CmsProject | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaOptions, setMediaOptions] = useState<MediaOption[]>([]);

  const categories = [
    'All',
    ...Array.from(new Set(projects.map((p) => p.filterGroup || p.category).filter(Boolean))),
  ];

  const sorted = [...projects].sort((a, b) => (a.order || 0) - (b.order || 0));

  const filtered = sorted.filter((p) => {
    const group = p.filterGroup || p.category;
    const matchesCat = categoryFilter === 'All' || group === categoryFilter;
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      (p.clientBrand && p.clientBrand.toLowerCase().includes(q)) ||
      (p.domain && p.domain.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  useEffect(() => {
    if (!showMediaPicker || mediaOptions.length > 0) return;
    let active = true;
    fetch('/api/admin/media', {
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((d) => {
        if (active && d.ok && Array.isArray(d.media)) {
          setMediaOptions(d.media);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showMediaPicker, mediaOptions.length]);

  const handleNew = () => {
    const nextIndex = String(projects.length + 1).padStart(2, '0');
    setEditing({
      id: `proj-${Date.now()}`,
      slug: '',
      index: nextIndex,
      title: '',
      category: 'Event & Campaign Websites',
      filterGroup: 'Event & Campaign',
      clientBrand: '',
      isFelixPlaza: false,
      shortDescription: '',
      overview: '',
      focusAreas: [],
      deliverables: ['Design System', 'Responsive Build', 'Deployment'],
      liveUrl: '',
      domain: '',
      screenshotSlotPath: '',
      imageSrc: '/images/hero_studio_visual_1797694259883.jpg',
      accentTone: '#F5B942',
      visualTheme: 'custom',
      order: projects.length + 1,
      published: true,
    });
    setIsNew(true);
    setShowMediaPicker(false);
  };

  const handleSave = async () => {
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    const cleaned: CmsProject = {
      ...editing,
      slug:
        editing.slug ||
        editing.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      liveUrl: editing.liveUrl?.trim() ? editing.liveUrl.trim() : null,
    };
    await onSaveProject(cleaned);
    setSaving(false);
    setEditing(null);
    setIsNew(false);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8 sm:py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#F4F4F6]">
            Our Work
          </h1>
          <p className="mt-1 text-[14px] text-[#9A9AA6]">
            {projects.filter((p) => p.published !== false).length} published of{' '}
            {projects.length} portfolio projects.
          </p>
        </div>

        <button type="button" onClick={handleNew} className={BTN_PRIMARY}>
          <Plus className="h-4 w-4" />
          <span>New project</span>
        </button>
      </div>

      {/* Unified Elevated Portfolio Panel */}
      <div className={`${SURFACE_CLASS} overflow-hidden`}>
        {/* Filter & View Bar */}
        <div className="flex flex-col gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 xl:pb-0">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`h-8 shrink-0 cursor-pointer rounded-[7px] px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#22222B] text-[#F4F4F6]'
                      : 'text-[#9A9AA6] hover:bg-white/[0.04] hover:text-[#E4E4EA]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative min-w-[190px] flex-1 sm:flex-none sm:w-[230px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#666672]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search projects..."
                className="h-8.5 w-full rounded-[7px] border border-white/[0.1] bg-[#0E0E12] pr-3 pl-8.5 text-[12.5px] text-[#F4F4F6] placeholder:text-[#666672] focus:border-[#F5B942]/75 focus:outline-none"
              />
            </div>

            <div className="inline-flex shrink-0 items-center rounded-[7px] bg-[#0E0E12] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#22222B] text-[#F4F4F6]'
                    : 'text-[#7A7A85] hover:text-[#E4E4EA]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#22222B] text-[#F4F4F6]'
                    : 'text-[#7A7A85] hover:text-[#E4E4EA]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11.5px] font-medium uppercase tracking-[0.04em] text-[#7A7A85]">
                  <th className="w-[42%] py-3 pr-4 pl-6 font-medium">Project</th>
                  <th className="py-3 pr-4 font-medium">Category</th>
                  <th className="py-3 pr-4 font-medium">Live link</th>
                  <th className="py-3 pr-4 font-medium">Published</th>
                  <th className="py-3 pr-6 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((proj) => (
                <tr
                  key={proj.id}
                  onClick={() => {
                    setEditing({ ...proj });
                    setIsNew(false);
                    setShowMediaPicker(false);
                  }}
                  className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                >
                  <td className="py-3.5 pr-4 pl-6">
                    <div className="flex items-center gap-3.5">
                      <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-[4px] bg-[#161619]">
                        {proj.imageSrc ? (
                          <Image
                            src={proj.imageSrc}
                            alt={proj.title}
                            fill
                            sizes="64px"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#5E5E66]">
                            <ImageIcon className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-medium text-[#EDEDEF]">
                          {proj.title}
                        </div>
                        <div className="truncate text-[12px] text-[#71717A]">
                          <span className="font-mono tabular-nums mr-1.5">
                            {proj.index}
                          </span>
                          <span>{proj.clientBrand}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-[13px] text-[#A1A1AA]">
                    {proj.filterGroup || proj.category}
                  </td>
                  <td
                    className="py-3 pr-4 text-[12.5px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {proj.liveUrl ? (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#A1A1AA] transition-colors hover:text-[#F5B942]"
                      >
                        <span className="max-w-[160px] truncate">
                          {proj.domain || 'Visit'}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[#5E5E66]">None</span>
                    )}
                  </td>
                  <td
                    className="py-3 pr-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ToggleSwitch
                      checked={proj.published !== false}
                      onChange={(next) =>
                        onSaveProject({ ...proj, published: next })
                      }
                      label={`Publish ${proj.title}`}
                    />
                  </td>
                  <td
                    className="py-3.5 pr-6 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing({ ...proj });
                          setIsNew(false);
                          setShowMediaPicker(false);
                        }}
                        className="h-7 cursor-pointer rounded-[5px] px-2.5 text-[12.5px] text-[#A1A1AA] transition-colors hover:bg-white/[0.06] hover:text-[#EDEDEF]"
                      >
                        Edit
                      </button>
                      <ConfirmDeleteButton
                        compact
                        onConfirm={() => onDeleteProject(proj.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 gap-x-5 gap-y-7 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
          {filtered.map((proj) => (
            <div key={proj.id} className="group">
              <div
                onClick={() => {
                  setEditing({ ...proj });
                  setIsNew(false);
                  setShowMediaPicker(false);
                }}
                className="relative aspect-[16/10] cursor-pointer overflow-hidden rounded-[8px] bg-[#0E0E12]"
              >
                {proj.imageSrc ? (
                  <Image
                    src={proj.imageSrc}
                    alt={proj.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : null}
              </div>

              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...proj });
                      setIsNew(false);
                      setShowMediaPicker(false);
                    }}
                    className="block truncate text-left text-[14px] font-medium text-[#EDEDEF] cursor-pointer transition-colors hover:text-[#F5B942]"
                  >
                    {proj.title}
                  </button>
                  <div className="mt-0.5 truncate text-[12.5px] text-[#71717A]">
                    {proj.clientBrand} · {proj.filterGroup || proj.category}
                  </div>
                </div>
                <ToggleSwitch
                  checked={proj.published !== false}
                  onChange={(next) =>
                    onSaveProject({ ...proj, published: next })
                  }
                  label={`Publish ${proj.title}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-[13.5px] text-[#7A7A85]">
          No projects match your search.
        </div>
      ) : null}
      </div>

      {/* Slide-Over Project Editor Drawer */}
      {editing ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setEditing(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-white/[0.1] bg-[#131317] shadow-2xl">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
              <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
                {isNew ? 'New project' : 'Edit project'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close drawer"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#8E8E93] hover:bg-white/[0.06] hover:text-[#EDEDEF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {/* Thumbnail Preview + Picker */}
              <div>
                <span className={LABEL_CLASS}>Preview image</span>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#0A0A0B]">
                  {editing.imageSrc ? (
                    <Image
                      src={editing.imageSrc}
                      alt={editing.title || 'Project preview'}
                      fill
                      sizes="460px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={editing.imageSrc || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, imageSrc: e.target.value })
                    }
                    placeholder="/images/project.webp"
                    className={`${INPUT_CLASS} h-8 font-mono text-[12px]`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker((v) => !v)}
                    className={`${BTN_SECONDARY} h-8 text-[12px]`}
                  >
                    {showMediaPicker ? 'Hide' : 'Browse'}
                  </button>
                </div>

                {showMediaPicker && mediaOptions.length > 0 ? (
                  <div className="mt-3 grid grid-cols-3 gap-2 max-h-48 overflow-y-auto rounded-[6px] border border-white/[0.08] bg-[#0A0A0B] p-2">
                    {mediaOptions.map((m) => (
                      <button
                        key={m.path}
                        type="button"
                        onClick={() => {
                          setEditing({ ...editing, imageSrc: m.path });
                          setShowMediaPicker(false);
                        }}
                        className={`relative aspect-[16/10] cursor-pointer overflow-hidden rounded-[4px] border transition-colors ${
                          editing.imageSrc === m.path
                            ? 'border-[#F5B942]'
                            : 'border-white/[0.08] hover:border-white/30'
                        }`}
                      >
                        <Image
                          src={m.path}
                          alt={m.name}
                          fill
                          sizes="140px"
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="proj-title" className={LABEL_CLASS}>
                    Title *
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="proj-client" className={LABEL_CLASS}>
                    Client
                  </label>
                  <input
                    id="proj-client"
                    type="text"
                    value={editing.clientBrand}
                    onChange={(e) =>
                      setEditing({ ...editing, clientBrand: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-group" className={LABEL_CLASS}>
                    Category
                  </label>
                  <input
                    id="proj-group"
                    type="text"
                    value={editing.filterGroup || editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        filterGroup: e.target.value,
                        category: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="proj-order" className={LABEL_CLASS}>
                    Order
                  </label>
                  <input
                    id="proj-order"
                    type="number"
                    min={1}
                    value={editing.order || 1}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        order: Number(e.target.value) || 1,
                        index: String(Number(e.target.value) || 1).padStart(
                          2,
                          '0'
                        ),
                      })
                    }
                    className={`${INPUT_CLASS} font-mono tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="proj-url" className={LABEL_CLASS}>
                  Live website URL
                </label>
                <input
                  id="proj-url"
                  type="url"
                  value={editing.liveUrl || ''}
                  onChange={(e) => {
                    const url = e.target.value;
                    const domain = url
                      .replace(/^https?:\/\//, '')
                      .replace(/\/.*$/, '');
                    setEditing({ ...editing, liveUrl: url, domain });
                  }}
                  placeholder="https://example.com"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="proj-short" className={LABEL_CLASS}>
                  Short description
                </label>
                <textarea
                  id="proj-short"
                  rows={2}
                  value={editing.shortDescription}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      shortDescription: e.target.value,
                    })
                  }
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              <div>
                <label htmlFor="proj-overview" className={LABEL_CLASS}>
                  Case study overview
                </label>
                <textarea
                  id="proj-overview"
                  rows={3}
                  value={editing.overview}
                  onChange={(e) =>
                    setEditing({ ...editing, overview: e.target.value })
                  }
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              <div>
                <label htmlFor="proj-deliverables" className={LABEL_CLASS}>
                  Deliverables (one per line)
                </label>
                <textarea
                  id="proj-deliverables"
                  rows={3}
                  value={(editing.deliverables || []).join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      deliverables: e.target.value
                        .split('\n')
                        .filter((l) => l.trim()),
                    })
                  }
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between border-t border-white/[0.07] pt-4 text-[13.5px] text-[#D4D4D8]">
                <span>Published on portfolio</span>
                <ToggleSwitch
                  checked={editing.published !== false}
                  onChange={(next) =>
                    setEditing({ ...editing, published: next })
                  }
                  label="Published on portfolio"
                />
              </label>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-white/[0.07] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className={BTN_SECONDARY}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || !editing.title.trim()}
                onClick={handleSave}
                className={BTN_PRIMARY}
              >
                {saving ? 'Saving...' : isNew ? 'Create project' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
