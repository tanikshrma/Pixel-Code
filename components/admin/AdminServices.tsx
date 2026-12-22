'use client';

import { useState } from 'react';
import {
  Check,
  Edit,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  X,
} from 'lucide-react';
import type { CmsService, CmsBudgetOption } from '@/lib/cms';

interface AdminServicesProps {
  services: CmsService[];
  onSaveService: (service: CmsService) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
  onSaveBudgets: (serviceId: string, budgets: CmsBudgetOption[]) => Promise<void>;
}

export default function AdminServices({
  services,
  onSaveService,
  onDeleteService,
  onSaveBudgets,
}: AdminServicesProps) {
  const [editingService, setEditingService] = useState<CmsService | null>(null);
  const [activeTabServiceId, setActiveTabServiceId] = useState<string>(
    services[0]?.id || ''
  );
  const [newBudgetLabel, setNewBudgetLabel] = useState('');
  const [saving, setSaving] = useState(false);

  const activeService =
    services.find((s) => s.id === activeTabServiceId) || services[0];

  const handleEditClick = (svc: CmsService) => {
    setEditingService({ ...svc });
  };

  const handleSaveEdit = async () => {
    if (!editingService) return;
    setSaving(true);
    await onSaveService(editingService);
    setSaving(false);
    setEditingService(null);
  };

  // Budget Tier Operations on activeService
  const handleToggleBudget = async (budgetId: string) => {
    if (!activeService) return;
    const updated = (activeService.budgetOptions || []).map((b) =>
      b.id === budgetId ? { ...b, enabled: !b.enabled } : b
    );
    await onSaveBudgets(activeService.id, updated);
  };

  const handleDeleteBudget = async (budgetId: string) => {
    if (!activeService) return;
    const updated = (activeService.budgetOptions || []).filter(
      (b) => b.id !== budgetId
    );
    await onSaveBudgets(activeService.id, updated);
  };

  const handleAddBudget = async () => {
    if (!activeService || !newBudgetLabel.trim()) return;
    const current = activeService.budgetOptions || [];
    const newTier: CmsBudgetOption = {
      id: `b-${Date.now()}`,
      label: newBudgetLabel.trim(),
      enabled: true,
      order: current.length + 1,
    };
    await onSaveBudgets(activeService.id, [...current, newTier]);
    setNewBudgetLabel('');
  };

  const handleMoveBudget = async (index: number, direction: 'up' | 'down') => {
    if (!activeService) return;
    const list = [...(activeService.budgetOptions || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    // re-assign orders
    const reordered = list.map((item, idx) => ({ ...item, order: idx + 1 }));
    await onSaveBudgets(activeService.id, reordered);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border border-white/10 bg-[#111111] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5B942]">
              <Layers className="h-3.5 w-3.5" />
              <span>Services &amp; Dynamic Budgets</span>
            </div>
            <h1 className="mt-1 font-display text-[22px] font-semibold text-[#F5F5F5]">
              Service Offerings &amp; Budget Tiers
            </h1>
            <p className="text-[13px] text-[#A1A1A1]">
              Manage descriptions, deliverables, and service-specific INR budget
              options that automatically populate the Contact dropdown.
            </p>
          </div>
        </div>
      </div>

      {/* Service Selector Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {services.map((svc) => {
          const isActive = activeTabServiceId === svc.id;
          return (
            <button
              key={svc.id}
              type="button"
              onClick={() => setActiveTabServiceId(svc.id)}
              className={`flex items-center gap-2 px-4 py-2 text-[13px] font-medium border transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#F5B942] bg-[#161616] text-[#F5B942]'
                  : 'border-white/10 bg-[#111111] text-[#A1A1A1] hover:text-[#F5F5F5] hover:border-white/20'
              }`}
            >
              <span className="font-mono text-[11px] opacity-70">
                {svc.number}
              </span>
              <span>{svc.title}</span>
              {!svc.published && (
                <span className="text-[10px] bg-rose-500/20 text-rose-400 px-1.5 py-0.2">
                  Draft
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Service Detailed Management */}
      {activeService && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Service Details & Deliverables */}
          <div className="lg:col-span-7 border border-white/10 bg-[#111111] p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[14px] text-[#F5B942] font-semibold">
                  {activeService.number}
                </span>
                <h2 className="font-display text-[20px] font-bold text-[#F5F5F5]">
                  {activeService.title}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveService({
                      ...activeService,
                      published: !activeService.published,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium border transition-colors cursor-pointer ${
                    activeService.published
                      ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10'
                      : 'border-white/20 text-[#A1A1A1] bg-[#0B0B0B]'
                  }`}
                >
                  {activeService.published ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Published</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Draft</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleEditClick(activeService)}
                  className="inline-flex items-center gap-1.5 border border-white/20 bg-[#0B0B0B] px-3 py-1 text-[12px] font-medium text-[#F5F5F5] hover:border-[#F5B942] hover:text-[#F5B942] transition-colors cursor-pointer"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit Details</span>
                </button>
              </div>
            </div>

            <div className="space-y-4 text-[13.5px]">
              <div>
                <span className="font-mono text-[11px] text-[#7A7A7A] uppercase">
                  Ideal For:
                </span>
                <p className="mt-1 text-[#E5E5E5]">{activeService.idealFor}</p>
              </div>

              <div>
                <span className="font-mono text-[11px] text-[#7A7A7A] uppercase">
                  Short Description:
                </span>
                <p className="mt-1 text-[#A1A1A1] leading-[1.6]">
                  {activeService.description}
                </p>
              </div>

              <div>
                <span className="font-mono text-[11px] text-[#7A7A7A] uppercase">
                  Detailed Overview:
                </span>
                <p className="mt-1 text-[#A1A1A1] leading-[1.6]">
                  {activeService.detailedDescription}
                </p>
              </div>

              <div>
                <span className="font-mono text-[11px] text-[#7A7A7A] uppercase">
                  Key Deliverables Included:
                </span>
                <ul className="mt-2 space-y-1.5">
                  {(activeService.deliverables || []).map((del, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-[#D4D4D4]"
                    >
                      <span className="h-1.5 w-1.5 bg-[#F5B942] shrink-0" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Budget Options Manager */}
          <div className="lg:col-span-5 border border-white/10 bg-[#111111] p-6 space-y-6">
            <div className="border-b border-white/10 pb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5B942]">
                Budget Configuration
              </span>
              <h3 className="mt-1 font-display text-[17px] font-semibold text-[#F5F5F5]">
                Dynamic INR Budget Options
              </h3>
              <p className="text-[12.5px] text-[#A1A1A1] mt-0.5">
                These options appear instantly on the Contact page when &ldquo;
                {activeService.title}&rdquo; is selected.
              </p>
            </div>

            {/* List of Current Budget Tiers */}
            <div className="space-y-2">
              {(activeService.budgetOptions || []).map((tier, idx) => (
                <div
                  key={tier.id}
                  className={`flex items-center justify-between p-3 border transition-colors ${
                    tier.enabled
                      ? 'border-white/15 bg-[#161616]'
                      : 'border-white/5 bg-[#0B0B0B] opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-[#7A7A7A]">
                      #{tier.order || idx + 1}
                    </span>
                    <span className="font-mono text-[13.5px] font-semibold text-[#F5F5F5]">
                      {tier.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Move Up */}
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveBudget(idx, 'up')}
                      className="p-1 text-[#7A7A7A] hover:text-[#F5F5F5] disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    {/* Move Down */}
                    <button
                      type="button"
                      disabled={idx === (activeService.budgetOptions?.length || 0) - 1}
                      onClick={() => handleMoveBudget(idx, 'down')}
                      className="p-1 text-[#7A7A7A] hover:text-[#F5F5F5] disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {/* Enable / Disable */}
                    <button
                      type="button"
                      onClick={() => handleToggleBudget(tier.id)}
                      className={`px-2 py-0.5 text-[11px] font-mono border cursor-pointer ${
                        tier.enabled
                          ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10'
                          : 'border-white/20 text-[#7A7A7A]'
                      }`}
                    >
                      {tier.enabled ? 'Active' : 'Disabled'}
                    </button>
                    {/* Delete Tier */}
                    <button
                      type="button"
                      onClick={() => handleDeleteBudget(tier.id)}
                      className="p-1 text-[#7A7A7A] hover:text-rose-400 cursor-pointer"
                      title="Delete tier"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Budget Option */}
            <div className="border-t border-white/10 pt-4">
              <label className="block text-[12px] font-medium text-[#E5E5E5] mb-1.5">
                Add New Budget Option for this Service
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBudgetLabel}
                  onChange={(e) => setNewBudgetLabel(e.target.value)}
                  placeholder="e.g. ₹50,000+"
                  className="flex-1 border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5] placeholder:text-[#666666] focus:border-[#F5B942] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddBudget}
                  disabled={!newBudgetLabel.trim()}
                  className="inline-flex cursor-pointer items-center gap-1.5 bg-[#F5B942] px-4 py-2 text-[12.5px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966] transition-colors disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Tier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl border border-white/20 bg-[#111111] p-6 sm:p-8 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display text-[18px] font-semibold text-[#F5F5F5]">
                Edit Service: {editingService.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] text-[#A1A1A1]">Number</label>
                  <input
                    type="text"
                    value={editingService.number}
                    onChange={(e) =>
                      setEditingService({ ...editingService, number: e.target.value })
                    }
                    className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#A1A1A1]">Display Title</label>
                  <input
                    type="text"
                    value={editingService.title}
                    onChange={(e) =>
                      setEditingService({ ...editingService, title: e.target.value })
                    }
                    className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">Ideal For</label>
                <input
                  type="text"
                  value={editingService.idealFor}
                  onChange={(e) =>
                    setEditingService({ ...editingService, idealFor: e.target.value })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">
                  Short Description (Homepage &amp; Grid)
                </label>
                <textarea
                  rows={2}
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">
                  Detailed Description (Services Page)
                </label>
                <textarea
                  rows={3}
                  value={editingService.detailedDescription}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      detailedDescription: e.target.value,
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
                  rows={4}
                  value={(editingService.deliverables || []).join('\n')}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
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
                onClick={() => setEditingService(null)}
                className="px-4 py-2 border border-white/15 text-[13px] text-[#A1A1A1] hover:text-[#F5F5F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#F5B942] px-5 py-2 text-[13px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966]"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Service Changes'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
