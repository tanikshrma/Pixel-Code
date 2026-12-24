'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  ExternalLink,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  Upload,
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

interface ProjectSaveResult {
  ok: boolean;
  project?: CmsProject;
  error?: string;
}

interface AdminProjectsProps {
  projects: CmsProject[];
  onSaveProject: (project: CmsProject) => Promise<ProjectSaveResult>;
  onDeleteProject: (id: string) => Promise<void>;
  getFirebaseIdToken?: () => Promise<string | null>;
}

interface MediaOption {
  name: string;
  path: string;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminProjects({
  projects,
  onSaveProject,
  onDeleteProject,
  getFirebaseIdToken,
}: AdminProjectsProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editing, setEditing] = useState<CmsProject | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaOptions, setMediaOptions] = useState<MediaOption[]>([]);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const clearPendingUpload = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
    setPendingFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const closeDrawer = useCallback(() => {
    if (saving || uploadingImage) return;
    clearPendingUpload();
    setFormError(null);
    setShowMediaPicker(false);
    setEditing(null);
    setIsNew(false);
  }, [clearPendingUpload, saving, uploadingImage]);

  const openEditor = useCallback(
    (proj: CmsProject) => {
      clearPendingUpload();
      setFormError(null);
      setShowMediaPicker(false);
      setEditing({ ...proj });
      setIsNew(false);
    },
    [clearPendingUpload]
  );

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
    clearPendingUpload();
    setFormError(null);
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
      imageSrc: '',
      accentTone: '#F5B942',
      visualTheme: 'custom',
      order: projects.length + 1,
      published: true,
    });
    setIsNew(true);
    setShowMediaPicker(false);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const mime = file.type.toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIME_TYPES.has(mime)) {
      setFormError('Unsupported file format. Please select a JPG, JPEG, PNG, or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size <= 0) {
      setFormError('The selected image file is empty.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFormError('Image size must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    setFormError(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
    setPendingFile(file);
    setShowMediaPicker(false);
  };

  const handleRemoveImage = () => {
    clearPendingUpload();
    setFormError(null);
    setEditing((prev) => (prev ? { ...prev, imageSrc: '' } : prev));
  };

  const handleSave = async () => {
    if (!editing || !editing.title.trim()) return;
    setFormError(null);
    setSaving(true);

    try {
      const computedSlug =
        editing.slug ||
        editing.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      let resolvedImageSrc = (editing.imageSrc || '').trim();

      if (pendingFile) {
        setUploadingImage(true);
        try {
          const formData = new FormData();
          formData.append('file', pendingFile);
          formData.append('slug', computedSlug || 'project');

          const firebaseIdToken = getFirebaseIdToken
            ? await getFirebaseIdToken()
            : null;
          const uploadHeaders: Record<string, string> = {
            'X-Requested-With': 'XMLHttpRequest',
          };
          if (firebaseIdToken) {
            uploadHeaders['X-Firebase-Id-Token'] = firebaseIdToken;
          }

          const uploadRes = await fetch('/api/admin/projects/upload', {
            method: 'POST',
            credentials: 'same-origin',
            headers: uploadHeaders,
            body: formData,
          });

          let uploadJson: { ok?: boolean; imageUrl?: string; error?: string } = {};
          try {
            uploadJson = (await uploadRes.json()) as typeof uploadJson;
          } catch {
            // Non-JSON response
          }

          if (!uploadRes.ok || !uploadJson.ok || !uploadJson.imageUrl) {
            setFormError(
              uploadJson.error || `Failed to upload project image (HTTP ${uploadRes.status}).`
            );
            return;
          }

          resolvedImageSrc = uploadJson.imageUrl;
          clearPendingUpload();
          setEditing((prev) =>
            prev ? { ...prev, imageSrc: resolvedImageSrc } : prev
          );
        } finally {
          setUploadingImage(false);
        }
      }

      const cleaned: CmsProject = {
        ...editing,
        slug: computedSlug,
        imageSrc: resolvedImageSrc,
        liveUrl: editing.liveUrl?.trim() ? editing.liveUrl.trim() : null,
      };

      const result = await onSaveProject(cleaned);
      if (!result.ok) {
        setFormError(result.error || 'Failed to save project.');
        return;
      }

      clearPendingUpload();
      setEditing(null);
      setIsNew(false);
      setShowMediaPicker(false);
    } catch (err) {
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'Unexpected error saving project.'
      );
    } finally {
      setSaving(false);
      setUploadingImage(false);
    }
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
                  onClick={() => openEditor(proj)}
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
                        onClick={() => openEditor(proj)}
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
                onClick={() => openEditor(proj)}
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
                    onClick={() => openEditor(proj)}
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
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-white/[0.1] bg-[#131317] shadow-2xl">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
              <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
                {isNew ? 'New project' : 'Edit project'}
              </h2>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close drawer"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#8E8E93] hover:bg-white/[0.06] hover:text-[#EDEDEF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {formError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[8px] border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              ) : null}

              {/* Upload Project Image + Thumbnail Preview + Picker */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="proj-image-upload" className={`${LABEL_CLASS} mb-0`}>
                    Upload Project Image
                  </label>
                  <span className="text-[11.5px] text-[#7A7A85]">
                    JPG, JPEG, PNG, WEBP · Max 5 MB
                  </span>
                </div>

                <input
                  id="proj-image-upload"
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileSelected}
                  className="sr-only"
                />

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#0A0A0B]">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt={editing.title || 'Selected project preview'}
                      className="h-full w-full object-cover"
                    />
                  ) : editing.imageSrc ? (
                    <Image
                      src={editing.imageSrc}
                      alt={editing.title || 'Project preview'}
                      fill
                      sizes="460px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#6E6E78]">
                      <ImageIcon className="h-6 w-6" aria-hidden="true" />
                      <span className="text-[12px]">No image selected</span>
                    </div>
                  )}

                  {pendingFile ? (
                    <div className="absolute top-2.5 left-2.5 rounded-[4px] border border-[#F5B942]/45 bg-[#0B0B0B]/85 px-2 py-0.5 text-[11px] font-medium text-[#F5B942] backdrop-blur-sm">
                      Ready to upload
                    </div>
                  ) : null}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={saving || uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className={`${BTN_SECONDARY} h-8 text-[12px]`}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {pendingFile || editing.imageSrc ? 'Replace image' : 'Choose image'}
                    </span>
                  </button>

                  {pendingFile || editing.imageSrc ? (
                    <button
                      type="button"
                      disabled={saving || uploadingImage}
                      onClick={handleRemoveImage}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-white/[0.1] bg-transparent px-3 text-[12px] font-medium text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-300 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    disabled={saving || uploadingImage}
                    onClick={() => setShowMediaPicker((v) => !v)}
                    className={`${BTN_SECONDARY} ml-auto h-8 text-[12px]`}
                  >
                    {showMediaPicker ? 'Hide library' : 'Media library'}
                  </button>
                </div>

                {pendingFile ? (
                  <p className="mt-2 truncate text-[12px] text-[#9A9AA6]">
                    Selected file: <span className="text-[#E4E4EA]">{pendingFile.name}</span>{' '}
                    ({formatFileSize(pendingFile.size)})
                  </p>
                ) : null}

                <div className="mt-2.5">
                  <input
                    type="text"
                    value={editing.imageSrc || ''}
                    onChange={(e) => {
                      if (pendingFile) clearPendingUpload();
                      setEditing({ ...editing, imageSrc: e.target.value });
                    }}
                    placeholder="/images/project.webp or uploaded URL"
                    aria-label="Project image path or URL"
                    className={`${INPUT_CLASS} h-8 font-mono text-[12px]`}
                  />
                </div>

                {showMediaPicker && mediaOptions.length > 0 ? (
                  <div className="mt-3 grid grid-cols-3 gap-2 max-h-48 overflow-y-auto rounded-[6px] border border-white/[0.08] bg-[#0A0A0B] p-2">
                    {mediaOptions.map((m) => (
                      <button
                        key={m.path}
                        type="button"
                        onClick={() => {
                          clearPendingUpload();
                          setEditing({ ...editing, imageSrc: m.path });
                          setShowMediaPicker(false);
                        }}
                        className={`relative aspect-[16/10] cursor-pointer overflow-hidden rounded-[4px] border transition-colors ${
                          !pendingFile && editing.imageSrc === m.path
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
                disabled={saving || uploadingImage}
                onClick={closeDrawer}
                className={BTN_SECONDARY}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || uploadingImage || !editing.title.trim()}
                onClick={handleSave}
                className={BTN_PRIMARY}
              >
                {uploadingImage
                  ? 'Uploading image...'
                  : saving
                    ? 'Saving...'
                    : isNew
                      ? 'Create project'
                      : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
