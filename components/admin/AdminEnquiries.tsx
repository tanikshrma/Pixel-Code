'use client';

import { useState } from 'react';
import { Check, Copy, Mail, Phone, Search } from 'lucide-react';
import type { CmsEnquiry, EnquiryStatus } from '@/lib/cms';
import {
  BTN_GHOST,
  BTN_PRIMARY,
  BTN_SECONDARY,
  ConfirmDeleteButton,
  formatShortDate,
  INPUT_CLASS,
  StatusLabel,
} from './AdminPrimitives';

interface AdminEnquiriesProps {
  enquiries: CmsEnquiry[];
  initialSelectedId?: string | null;
  onUpdateStatus: (id: string, status: EnquiryStatus) => Promise<void>;
  onUpdateNotes: (id: string, notes: string) => Promise<void>;
  onDeleteEnquiry: (id: string) => Promise<void>;
}

const STATUS_TABS: Array<'All' | EnquiryStatus> = [
  'All',
  'New',
  'Contacted',
  'In Progress',
  'Completed',
];

export default function AdminEnquiries({
  enquiries,
  initialSelectedId,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteEnquiry,
}: AdminEnquiriesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId || enquiries[0]?.id || null
  );
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [savingNotes, setSavingNotes] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const uniqueServices = Array.from(
    new Set(enquiries.map((e) => e.projectType).filter(Boolean))
  );

  const filtered = enquiries.filter((e) => {
    const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
    const matchesService =
      serviceFilter === 'All' || e.projectType === serviceFilter;
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.phone.toLowerCase().includes(q) ||
      (e.businessName && e.businessName.toLowerCase().includes(q)) ||
      e.projectDetails.toLowerCase().includes(q);
    return matchesStatus && matchesService && matchesSearch;
  });

  const selectedEnquiry =
    enquiries.find((e) => e.id === selectedId) || filtered[0] || null;

  const draftNotes = selectedEnquiry
    ? notesById[selectedEnquiry.id] ?? selectedEnquiry.internalNotes ?? ''
    : '';

  const setDraftNotes = (value: string) => {
    if (!selectedEnquiry) return;
    setNotesById((prev) => ({ ...prev, [selectedEnquiry.id]: value }));
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setSavingNotes(true);
    await onUpdateNotes(selectedEnquiry.id, draftNotes);
    setNotesById((prev) => {
      const next = { ...prev };
      delete next[selectedEnquiry.id];
      return next;
    });
    setSavingNotes(false);
  };

  const handleCopy = async (enq: CmsEnquiry) => {
    const text = [
      `Client: ${enq.name}${enq.businessName ? ` (${enq.businessName})` : ''}`,
      `Email: ${enq.email}`,
      `Phone: ${enq.phone}`,
      `Service: ${enq.projectType}`,
      `Budget: ${enq.budgetRange}`,
      `Status: ${enq.status}`,
      '',
      enq.projectDetails,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopiedId(enq.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const notesDirty =
    selectedEnquiry !== null &&
    draftNotes !== (selectedEnquiry.internalNotes || '');

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Compact Toolbar */}
      <div className="flex flex-col gap-3 border-b border-white/[0.07] px-5 py-3.5 sm:px-7 xl:flex-row xl:items-center xl:justify-between">
        {/* Segmented Status Filter */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 xl:pb-0">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            const count =
              tab === 'All'
                ? enquiries.length
                : enquiries.filter((e) => e.status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white/[0.09] text-[#EDEDEF]'
                    : 'text-[#8E8E93] hover:bg-white/[0.04] hover:text-[#D4D4D8]'
                }`}
              >
                <span>{tab}</span>
                <span className="font-mono text-[11px] tabular-nums text-[#5E5E66]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Service Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:flex-none sm:w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5E5E66]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search enquiries..."
              className="h-8 w-full rounded-[6px] border border-white/[0.09] bg-[#0F0F11] pr-3 pl-8 text-[12.5px] text-[#EDEDEF] placeholder:text-[#5E5E66] focus:border-[#F5B942]/70 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="h-8 cursor-pointer rounded-[6px] border border-white/[0.09] bg-[#0F0F11] px-2.5 text-[12.5px] text-[#D4D4D8] focus:border-[#F5B942]/70 focus:outline-none"
          >
            <option value="All">All services</option>
            {uniqueServices.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Split-Pane Inbox */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[360px_1fr]">
        {/* Left: Message List */}
        <div className="overflow-y-auto border-b border-white/[0.07] lg:border-r lg:border-b-0">
          {filtered.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-[13.5px] text-[#8E8E93]">
                No enquiries match your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('All');
                  setServiceFilter('All');
                }}
                className="mt-3 cursor-pointer text-[12.5px] text-[#F5B942] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {filtered.map((enq) => {
                const isSelected = selectedEnquiry?.id === enq.id;
                return (
                  <button
                    key={enq.id}
                    type="button"
                    onClick={() => setSelectedId(enq.id)}
                    className={`block w-full cursor-pointer px-5 py-4 text-left transition-colors ${
                      isSelected
                        ? 'bg-white/[0.055]'
                        : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`truncate text-[13.5px] ${
                          enq.status === 'New'
                            ? 'font-semibold text-[#EDEDEF]'
                            : 'font-medium text-[#D4D4D8]'
                        }`}
                      >
                        {enq.name}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#5E5E66]">
                        {formatShortDate(enq.createdAt)}
                      </span>
                    </div>

                    <div className="mt-0.5 truncate text-[12.5px] text-[#8E8E93]">
                      {enq.projectType}
                      <span className="mx-1.5 text-[#5E5E66]">·</span>
                      <span className="font-mono text-[12px] tabular-nums">
                        {enq.budgetRange}
                      </span>
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.45] text-[#63636B]">
                      {enq.projectDetails}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between">
                      <StatusLabel status={enq.status} />
                      {enq.businessName ? (
                        <span className="truncate max-w-[160px] text-[11.5px] text-[#5E5E66]">
                          {enq.businessName}
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Reading & Action Pane */}
        <div className="overflow-y-auto px-6 py-7 sm:px-10">
          {selectedEnquiry ? (
            <div className="mx-auto max-w-2xl">
              {/* Header */}
              <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-start">
                <div>
                  <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
                    {selectedEnquiry.name}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-[#8E8E93]">
                    {selectedEnquiry.businessName ? (
                      <>
                        <span>{selectedEnquiry.businessName}</span>
                        <span className="text-[#5E5E66]">·</span>
                      </>
                    ) : null}
                    <span className="font-mono text-[12px] tabular-nums">
                      {new Date(selectedEnquiry.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEnquiry)}
                    className={BTN_GHOST}
                  >
                    {copiedId === selectedEnquiry.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <ConfirmDeleteButton
                    onConfirm={async () => {
                      await onDeleteEnquiry(selectedEnquiry.id);
                      setSelectedId(null);
                    }}
                  />
                </div>
              </div>

              {/* Status Segmented Control */}
              <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.07] py-4">
                <span className="text-[12.5px] text-[#71717A] mr-1">Status</span>
                <div className="inline-flex flex-wrap items-center gap-1 rounded-[7px] bg-white/[0.03] p-1">
                  {(['New', 'Contacted', 'In Progress', 'Completed'] as EnquiryStatus[]).map(
                    (st) => {
                      const active = selectedEnquiry.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateStatus(selectedEnquiry.id, st)}
                          className={`h-7 cursor-pointer rounded-[5px] px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[#222226] text-[#EDEDEF]'
                              : 'text-[#8E8E93] hover:text-[#D4D4D8]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Unboxed Key-Value Metadata */}
              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-white/[0.07] py-6 sm:grid-cols-2">
                <div>
                  <dt className="text-[12px] text-[#71717A]">Service</dt>
                  <dd className="mt-0.5 text-[14px] font-medium text-[#EDEDEF]">
                    {selectedEnquiry.projectType}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#71717A]">Estimated Budget</dt>
                  <dd className="mt-0.5 font-mono text-[14px] font-medium tabular-nums text-[#F5B942]">
                    {selectedEnquiry.budgetRange}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#71717A]">Email</dt>
                  <dd className="mt-0.5 text-[13.5px]">
                    <a
                      href={`mailto:${selectedEnquiry.email}`}
                      className="text-[#D4D4D8] transition-colors hover:text-[#F5B942]"
                    >
                      {selectedEnquiry.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#71717A]">Phone</dt>
                  <dd className="mt-0.5 font-mono text-[13.5px] tabular-nums">
                    <a
                      href={`tel:${selectedEnquiry.phone.replace(/\s+/g, '')}`}
                      className="text-[#D4D4D8] transition-colors hover:text-[#F5B942]"
                    >
                      {selectedEnquiry.phone}
                    </a>
                  </dd>
                </div>
              </dl>

              {/* Brief Message */}
              <div className="border-b border-white/[0.07] py-6">
                <h3 className="text-[12px] font-medium text-[#71717A]">
                  Project Brief
                </h3>
                <p className="mt-2.5 max-w-[65ch] text-[14.5px] leading-[1.7] text-[#E4E4E7] whitespace-pre-wrap">
                  {selectedEnquiry.projectDetails}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <a
                    href={`mailto:${selectedEnquiry.email}?subject=${encodeURIComponent(
                      `Re: ${selectedEnquiry.projectType} enquiry — Pixel & Code`
                    )}`}
                    className={BTN_PRIMARY}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Reply by email</span>
                  </a>
                  <a
                    href={`tel:${selectedEnquiry.phone.replace(/\s+/g, '')}`}
                    className={BTN_SECONDARY}
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call client</span>
                  </a>
                </div>
              </div>

              {/* Internal Notes */}
              <div className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="internal-notes"
                    className="text-[12.5px] font-medium text-[#C8C8CE]"
                  >
                    Internal notes
                  </label>
                  <span className="text-[11.5px] text-[#5E5E66]">
                    Private to you
                  </span>
                </div>
                <textarea
                  id="internal-notes"
                  rows={4}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Write call notes, quote sent, or next follow-up date..."
                  className={`${INPUT_CLASS} resize-y`}
                />
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={!notesDirty || savingNotes}
                    onClick={handleSaveNotes}
                    className={BTN_SECONDARY}
                  >
                    {savingNotes ? 'Saving...' : notesDirty ? 'Save notes' : 'Saved'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-[13.5px] text-[#5E5E66]">
              Select an enquiry to read the brief.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
