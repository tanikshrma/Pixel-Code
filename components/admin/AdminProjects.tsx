'use client';

import { useState } from 'react';
import {
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { CmsProject } from '@/lib/cms';

interface AdminProjectsProps {
  projects: CmsProject[];
  onSaveProject: (project: CmsProject) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

export default function AdminProjects({
  projects,
  onSaveProject,
  onDeleteProject,
}: AdminProjectsProps) {
  const [editingProject, setEditingProject] = useState<CmsProject | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');
  const [saving, setSaving] = useState(false);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];

  const filtered = projects.filter(
    (p) => filterCategory === 'All' || p.category === filterCategory
  );

  const handleStartCreate = () => {
    const nextIndex = String(projects.length + 1).padStart(2, '0');
    setEditingProject({
      id: `proj-${Date.now()}`,
      slug: `new-project-${Date.now()}`,
      index: nextIndex,
      title: '',
      category: 'Website Design & Development',
      filterGroup: 'Event & Campaign',
      clientBrand: '',
      isFelixPlaza: false,
      shortDescription: '',
      overview: '',
      focusAreas: ['Responsive Design', 'Custom Frontend', 'Speed Optimization'],
      deliverables: ['Design System', 'Next.js Build', 'SEO Setup'],
      liveUrl: 'https://',
      domain: '',
      screenshotSlotPath: '',
      accentTone: '#F5B942',
      visualTheme: 'custom',
      order: projects.length + 1,
      published: true,
    });
    setIsCreating(true);
  };

  const handleSave = async () => {
    if (!editingProject || !editingProject.title.trim()) return;
    setSaving(true);
    await onSaveProject(editingProject);
    setSaving(false);
    setEditingProject(null);
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="border border-white/10 bg-[#111111] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5B942]">
              <FolderGit2 className="h-3.5 w-3.5" />
              <span>Portfolio Management</span>
            </div>
            <h1 className="mt-1 font-display text-[22px] font-semibold text-[#F5F5F5]">
              Our Work Projects ({projects.length})
            </h1>
            <p className="text-[13px] text-[#A1A1A1]">
              Manage live case studies, client names, category tags, and verified live URLs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5] focus:border-[#F5B942] focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleStartCreate}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#F5B942] px-4 py-2 text-[13px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966] transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Project</span>
            </button>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((proj) => (
          <div
            key={proj.id}
            className="border border-white/10 bg-[#111111] p-5 flex flex-col justify-between hover:border-white/20 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <span className="font-mono text-[12px] text-[#F5B942] font-semibold">
                  #{proj.index}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onSaveProject({
                        ...proj,
                        published: !proj.published,
                      })
                    }
                    className={`px-2 py-0.5 text-[10.5px] font-mono border cursor-pointer ${
                      proj.published !== false
                        ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10'
                        : 'border-white/20 text-[#7A7A7A]'
                    }`}
                  >
                    {proj.published !== false ? 'Live' : 'Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject({ ...proj });
                      setIsCreating(false);
                    }}
                    className="p-1 text-[#A1A1A1] hover:text-[#F5B942] cursor-pointer"
                    title="Edit project"
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    className="p-1 text-[#A1A1A1] hover:text-rose-400 cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <h3 className="font-display text-[16px] font-semibold text-[#F5F5F5]">
                  {proj.title}
                </h3>
                <div className="mt-1 flex items-center gap-2 text-[12px]">
                  <span className="text-[#F5B942]">{proj.clientBrand}</span>
                  <span className="text-[#666666]">&bull;</span>
                  <span className="text-[#A1A1A1]">{proj.category}</span>
                </div>
                <p className="mt-2 text-[13px] leading-[1.6] text-[#7A7A7A] line-clamp-2">
                  {proj.shortDescription || proj.overview}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[12px]">
              {proj.liveUrl ? (
                <a
                  href={proj.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#A1A1A1] hover:text-[#F5B942]"
                >
                  <span className="truncate max-w-[170px]">
                    {proj.domain || 'Visit live site'}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              ) : (
                <span className="text-[#666666]">Preview only</span>
              )}
              <span className="font-mono text-[11px] text-[#666666]">
                Order: {proj.order}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl border border-white/20 bg-[#111111] p-6 sm:p-8 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display text-[18px] font-semibold text-[#F5F5F5]">
                {isCreating ? 'Add New Portfolio Project' : `Edit: ${editingProject.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] text-[#A1A1A1]">Project Title *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.title}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        title: e.target.value,
                        slug:
                          editingProject.slug ||
                          e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                      })
                    }
                    className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#A1A1A1]">Client / Brand Name</label>
                  <input
                    type="text"
                    value={editingProject.clientBrand}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        clientBrand: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] text-[#A1A1A1]">Category Tag</label>
                  <input
                    type="text"
                    value={editingProject.category}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        category: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#A1A1A1]">Display Index (e.g. 01)</label>
                  <input
                    type="text"
                    value={editingProject.index}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        index: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">Live URL (Website link)</label>
                <input
                  type="text"
                  value={editingProject.liveUrl || ''}
                  onChange={(e) => {
                    const url = e.target.value;
                    const domain = url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
                    setEditingProject({
                      ...editingProject,
                      liveUrl: url,
                      domain,
                    });
                  }}
                  placeholder="https://example.com"
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">Short Description</label>
                <textarea
                  rows={2}
                  value={editingProject.shortDescription}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      shortDescription: e.target.value,
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">Overview</label>
                <textarea
                  rows={3}
                  value={editingProject.overview}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      overview: e.target.value,
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">
                  Deliverables (one per line)
                </label>
                <textarea
                  rows={3}
                  value={(editingProject.deliverables || []).join('\n')}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      deliverables: e.target.value.split('\n').filter((l) => l.trim()),
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="px-4 py-2 border border-white/15 text-[13px] text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !editingProject.title.trim()}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#F5B942] px-5 py-2 text-[13px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966] disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Project'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
