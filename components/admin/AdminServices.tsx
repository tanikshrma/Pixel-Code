'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import type { CmsBudgetOption, CmsService } from '@/lib/cms';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  ConfirmDeleteButton,
  INPUT_CLASS,
  LABEL_CLASS,
  ToggleSwitch,
} from './AdminPrimitives';

interface AdminServicesProps {
  services: CmsService[];
  onSaveService: (service: CmsService) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
  onSaveBudgets: (
    serviceId: string,
    budgets: CmsBudgetOption[]
  ) => Promise<void>;
}

export default function AdminServices({
  services,
  onSaveService,
  onSaveBudgets,
}: AdminServicesProps) {
  const [selectedId, setSelectedId] = useState<string>(services[0]?.id || '');
  const activeService =
    services.find((s) => s.id === selectedId) || services[0] || null;

  const [draftsById, setDraftsById] = useState<Record<string, CmsService>>({});
  const [newBudgetLabel, setNewBudgetLabel] = useState('');
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [editingBudgetValue, setEditingBudgetValue] = useState('');
  const [newDeliverable, setNewDeliverable] = useState('');
  const [savingService, setSavingService] = useState(false);

  const draft = activeService
    ? draftsById[activeService.id] || activeService
    : null;

  const setDraft = (updated: CmsService) => {
    setDraftsById((prev) => ({ ...prev, [updated.id]: updated }));
  };

  const handleSelectService = (id: string) => {
    setSelectedId(id);
    setEditingBudgetId(null);
    setNewDeliverable('');
  };

  const handleSaveDetails = async () => {
    if (!draft) return;
    setSavingService(true);
    await onSaveService(draft);
    setDraftsById((prev) => {
      const next = { ...prev };
      delete next[draft.id];
      return next;
    });
    setSavingService(false);
  };

  const handleTogglePublished = async (next: boolean) => {
    if (!activeService) return;
    const updated = { ...activeService, published: next };
    if (draftsById[activeService.id]) {
      setDraft({ ...draftsById[activeService.id], published: next });
    }
    await onSaveService(updated);
  };

  const handleToggleBudget = async (budgetId: string, next: boolean) => {
    if (!activeService) return;
    const updated = (activeService.budgetOptions || []).map((b) =>
      b.id === budgetId ? { ...b, enabled: next } : b
    );
    await onSaveBudgets(activeService.id, updated);
  };

  const handleDeleteBudget = async (budgetId: string) => {
    if (!activeService) return;
    const updated = (activeService.budgetOptions || [])
      .filter((b) => b.id !== budgetId)
      .map((item, idx) => ({ ...item, order: idx + 1 }));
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

  const handleSaveBudgetRename = async (budgetId: string) => {
    if (!activeService || !editingBudgetValue.trim()) {
      setEditingBudgetId(null);
      return;
    }
    const updated = (activeService.budgetOptions || []).map((b) =>
      b.id === budgetId ? { ...b, label: editingBudgetValue.trim() } : b
    );
    await onSaveBudgets(activeService.id, updated);
    setEditingBudgetId(null);
  };

  const handleMoveBudget = async (index: number, direction: 'up' | 'down') => {
    if (!activeService) return;
    const list = [...(activeService.budgetOptions || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
    const reordered = list.map((item, idx) => ({ ...item, order: idx + 1 }));
    await onSaveBudgets(activeService.id, reordered);
  };

  const handleAddDeliverable = () => {
    if (!draft || !newDeliverable.trim()) return;
    setDraft({
      ...draft,
      deliverables: [...(draft.deliverables || []), newDeliverable.trim()],
    });
    setNewDeliverable('');
  };

  const handleRemoveDeliverable = (index: number) => {
    if (!draft) return;
    setDraft({
      ...draft,
      deliverables: (draft.deliverables || []).filter((_, i) => i !== index),
    });
  };

  const isDirty =
    draft &&
    activeService &&
    (draft.title !== activeService.title ||
      draft.idealFor !== activeService.idealFor ||
      draft.description !== activeService.description ||
      draft.detailedDescription !== activeService.detailedDescription ||
      draft.ctaLabel !== activeService.ctaLabel ||
      JSON.stringify(draft.deliverables || []) !==
        JSON.stringify(activeService.deliverables || []));

  return (
    <div className="grid min-h-[calc(100vh-3.5rem)] grid-cols-1 lg:grid-cols-[260px_1fr]">
      {/* Left: Service Index List */}
      <div className="border-b border-white/[0.07] p-4 lg:border-r lg:border-b-0 lg:py-6">
        <div className="px-2.5 pb-2.5 text-[11.5px] font-medium text-[#5E5E66]">
          Services ({services.length})
        </div>
        <div className="flex flex-row gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {services.map((svc) => {
            const active = activeService?.id === svc.id;
            const enabledBudgets = (svc.budgetOptions || []).filter(
              (b) => b.enabled !== false
            ).length;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => handleSelectService(svc.id)}
                className={`flex shrink-0 cursor-pointer items-center justify-between gap-3 rounded-[6px] px-2.5 py-2.5 text-left transition-colors lg:w-full ${
                  active
                    ? 'bg-white/[0.07] text-[#EDEDEF]'
                    : 'text-[#8E8E93] hover:bg-white/[0.03] hover:text-[#D4D4D8]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="font-mono text-[11px] tabular-nums text-[#5E5E66]">
                    {svc.number}
                  </span>
                  <span className="truncate text-[13px] font-medium">
                    {svc.shortTitle || svc.title}
                  </span>
                </span>
                <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-[#5E5E66] lg:inline">
                  {svc.published === false ? 'Hidden' : enabledBudgets}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Service Workspace */}
      <div className="px-5 py-7 sm:px-9 sm:py-8">
        {activeService && draft ? (
          <div className="mx-auto max-w-3xl space-y-10">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-center">
              <div>
                <div className="text-[12px] font-mono tabular-nums text-[#71717A]">
                  Service {activeService.number}
                </div>
                <h1 className="mt-1 font-display text-[24px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
                  {activeService.title}
                </h1>
              </div>

              <div className="flex items-center gap-5">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] text-[#A1A1AA]">
                  <ToggleSwitch
                    checked={activeService.published !== false}
                    onChange={handleTogglePublished}
                    label="Publish service"
                  />
                  <span>{activeService.published !== false ? 'Published' : 'Hidden'}</span>
                </label>

                <button
                  type="button"
                  disabled={!isDirty || savingService}
                  onClick={handleSaveDetails}
                  className={BTN_PRIMARY}
                >
                  {savingService ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>

            {/* Section 1: Dynamic Budget Tiers */}
            <section>
              <div className="mb-4">
                <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
                  Budget ranges (INR)
                </h2>
                <p className="mt-0.5 text-[13px] text-[#8E8E93]">
                  These options automatically appear in the Contact form when a visitor picks {activeService.title}.
                </p>
              </div>

              <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
                {(activeService.budgetOptions || []).length === 0 ? (
                  <div className="py-6 text-[13px] text-[#5E5E66]">
                    No budget ranges configured yet. Add your first range below.
                  </div>
                ) : (
                  (activeService.budgetOptions || []).map((tier, idx) => (
                    <div
                      key={tier.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="w-5 font-mono text-[11.5px] tabular-nums text-[#5E5E66]">
                          {idx + 1}
                        </span>
                        {editingBudgetId === tier.id ? (
                          <div className="flex flex-1 items-center gap-2 max-w-xs">
                            <input
                              type="text"
                              autoFocus
                              value={editingBudgetValue}
                              onChange={(e) =>
                                setEditingBudgetValue(e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleSaveBudgetRename(tier.id);
                                } else if (e.key === 'Escape') {
                                  setEditingBudgetId(null);
                                }
                              }}
                              className={`${INPUT_CLASS} h-8 font-mono text-[13px]`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveBudgetRename(tier.id)}
                              className="h-8 cursor-pointer rounded-[5px] bg-[#F5B942] px-2.5 text-[12px] font-semibold text-[#0A0A0B]"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBudgetId(tier.id);
                              setEditingBudgetValue(tier.label);
                            }}
                            title="Click to edit label"
                            className={`cursor-pointer truncate font-mono text-[13.5px] tabular-nums transition-colors hover:text-[#F5B942] ${
                              tier.enabled !== false
                                ? 'text-[#EDEDEF]'
                                : 'text-[#5E5E66] line-through'
                            }`}
                          >
                            {tier.label}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveBudget(idx, 'up')}
                          aria-label="Move up"
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] text-[#71717A] transition-colors hover:bg-white/[0.05] hover:text-[#EDEDEF] disabled:opacity-25"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            idx === (activeService.budgetOptions?.length || 0) - 1
                          }
                          onClick={() => handleMoveBudget(idx, 'down')}
                          aria-label="Move down"
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] text-[#71717A] transition-colors hover:bg-white/[0.05] hover:text-[#EDEDEF] disabled:opacity-25"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <div className="mx-1">
                          <ToggleSwitch
                            checked={tier.enabled !== false}
                            onChange={(next) =>
                              handleToggleBudget(tier.id, next)
                            }
                            label={`Toggle ${tier.label}`}
                          />
                        </div>
                        <ConfirmDeleteButton
                          compact
                          onConfirm={() => handleDeleteBudget(tier.id)}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Inline Add Budget Range */}
              <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={newBudgetLabel}
                  onChange={(e) => setNewBudgetLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddBudget();
                  }}
                  placeholder="Add range, e.g. ₹40,000+"
                  className={`${INPUT_CLASS} h-9 font-mono text-[13px] sm:max-w-xs`}
                />
                <button
                  type="button"
                  disabled={!newBudgetLabel.trim()}
                  onClick={handleAddBudget}
                  className={BTN_SECONDARY}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add range</span>
                </button>
              </div>
            </section>

            {/* Section 2: Editable Service Content */}
            <section className="border-t border-white/[0.07] pt-9 space-y-5">
              <div>
                <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
                  Service details
                </h2>
                <p className="mt-0.5 text-[13px] text-[#8E8E93]">
                  Copy shown on the homepage overview and the Services page.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="svc-title" className={LABEL_CLASS}>
                    Title
                  </label>
                  <input
                    id="svc-title"
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft({ ...draft, title: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="svc-cta" className={LABEL_CLASS}>
                    Button label
                  </label>
                  <input
                    id="svc-cta"
                    type="text"
                    value={draft.ctaLabel}
                    onChange={(e) =>
                      setDraft({ ...draft, ctaLabel: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="svc-ideal" className={LABEL_CLASS}>
                  Ideal for
                </label>
                <input
                  id="svc-ideal"
                  type="text"
                  value={draft.idealFor}
                  onChange={(e) =>
                    setDraft({ ...draft, idealFor: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="svc-short" className={LABEL_CLASS}>
                  Short summary
                </label>
                <textarea
                  id="svc-short"
                  rows={2}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              <div>
                <label htmlFor="svc-detail" className={LABEL_CLASS}>
                  Full description
                </label>
                <textarea
                  id="svc-detail"
                  rows={4}
                  value={draft.detailedDescription}
                  onChange={(e) =>
                    setDraft({ ...draft, detailedDescription: e.target.value })
                  }
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              {/* Deliverables List */}
              <div>
                <span className={LABEL_CLASS}>What&apos;s included</span>
                <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
                  {(draft.deliverables || []).map((item, idx) => (
                    <div
                      key={`${item}-${idx}`}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <span className="text-[13.5px] text-[#D4D4D8]">
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDeliverable(idx)}
                        aria-label={`Remove ${item}`}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] text-[#5E5E66] transition-colors hover:bg-white/[0.05] hover:text-rose-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={newDeliverable}
                    onChange={(e) => setNewDeliverable(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddDeliverable();
                      }
                    }}
                    placeholder="Add included deliverable..."
                    className={`${INPUT_CLASS} h-9 sm:max-w-sm`}
                  />
                  <button
                    type="button"
                    disabled={!newDeliverable.trim()}
                    onClick={handleAddDeliverable}
                    className={BTN_SECONDARY}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add item</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div className="py-16 text-center text-[13.5px] text-[#5E5E66]">
            Select a service to edit.
          </div>
        )}
      </div>
    </div>
  );
}
