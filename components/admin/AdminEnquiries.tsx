'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, Inbox, Mail, Phone, Search } from 'lucide-react';
import type { CmsEnquiry, EnquiryStatus } from '@/lib/cms';
import {
  BTN_GHOST,
  BTN_PRIMARY,
  BTN_SECONDARY,
  ConfirmDeleteButton,
  formatShortDate,
  INPUT_CLASS,
  StatusLabel,
  SURFACE_CLASS,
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

  if (enquiries.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8 sm:py-8">
        <div className="pb-6">
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#F4F4F6]">
            Enquiries
          </h1>
          <p className="mt-1 text-[14px] text-[#9A9AA6]">
            Client inquiries submitted through your Contact page appear here in real time.
          </p>
        </div>

        <div
          className={`${SURFACE_CLASS} flex min-h-[420px] flex-col items-center justify-center px-6 py-16 text-center`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#F5B942]/12 text-[#F5B942]">
            <Inbox className="h-6 w-6" strokeWidth={1.6} />
          </div>
          <h2 className="mt-5 font-display text-[18px] font-semibold text-[#F4F4F6]">
            Your inbox is clean
          </h2>
          <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#9A9AA6]">
            There are no real enquiries yet. When someone submits a project request on your website, you will see their contact details, selected budget, and brief right here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link href="/contact" target="_blank" className={BTN_PRIMARY}>
              <span>Open contact page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
    <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-3 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#F4F4F6]">
            Enquiries
          </h1>
          <p className="mt-1 text-[14px] text-[#9A9AA6]">
            {enquiries.length} total {enquiries.length === 1 ? 'submission' : 'submissions'} received from your website.
          </p>
        </div>
      </div>

      {/* Unified Framed Split-Pane Inbox */}
      <div className={`${SURFACE_CLASS} overflow-hidden`}>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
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
                  className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#22222B] text-[#F4F4F6]'
                      : 'text-[#9A9AA6] hover:bg-white/[0.04] hover:text-[#E4E4EA]'
                  }`}
                >
                  <span>{tab}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#7A7A85]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:flex-none sm:w-[230px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#666672]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search client or brief..."
                className="h-8.5 w-full rounded-[7px] border border-white/[0.1] bg-[#0E0E12] pr-3 pl-8.5 text-[12.5px] text-[#F4F4F6] placeholder:text-[#666672] focus:border-[#F5B942]/75 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by service"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="h-8.5 cursor-pointer rounded-[7px] border border-white/[0.1] bg-[#0E0E12] px-2.5 text-[12.5px] text-[#D4D4DC] focus:border-[#F5B942]/75 focus:outline-none"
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

        {/* Split Pane */}
        <div className="grid min-h-[540px] grid-cols-1 lg:grid-cols-[360px_1fr]">
          {/* List */}
          <div className="max-h-[680px] overflow-y-auto border-b border-white/[0.07] lg:border-r lg:border-b-0">
            {filtered.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-[13.5px] text-[#9A9AA6]">
                  No enquiries match your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('All');
                    setServiceFilter('All');
                  }}
                  className="mt-3 cursor-pointer text-[12.5px] font-medium text-[#F5B942] hover:underline"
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
                          ? 'bg-[#1D1D25]'
                          : 'hover:bg-white/[0.025]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`truncate text-[13.5px] ${
                            enq.status === 'New'
                              ? 'font-semibold text-[#F4F4F6]'
                              : 'font-medium text-[#E4E4EA]'
                          }`}
                        >
                          {enq.name}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#7A7A85]">
                          {formatShortDate(enq.createdAt)}
                        </span>
                      </div>

                      <div className="mt-1 truncate text-[12.5px] text-[#9A9AA6]">
                        {enq.projectType}
                        <span className="mx-1.5 text-[#4E4E5A]">·</span>
                        <span className="font-mono text-[12px] tabular-nums text-[#D4D4DC]">
                          {enq.budgetRange}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.5] text-[#7A7A85]">
                        {enq.projectDetails}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <StatusLabel status={enq.status} />
                        {enq.businessName ? (
                          <span className="max-w-[155px] truncate text-[11.5px] text-[#7A7A85]">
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

          {/* Detail Pane */}
          <div className="max-h-[680px] overflow-y-auto px-6 py-7 sm:px-9">
            {selectedEnquiry ? (
              <div className="mx-auto max-w-2xl">
                <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#F4F4F6]">
                      {selectedEnquiry.name}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-[#9A9AA6]">
                      {selectedEnquiry.businessName ? (
                        <>
                          <span>{selectedEnquiry.businessName}</span>
                          <span className="text-[#4E4E5A]">·</span>
                        </>
                      ) : null}
                      <span className="font-mono text-[12px] tabular-nums text-[#7A7A85]">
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

                {/* Status Bar */}
                <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.07] py-4">
                  <span className="mr-1 text-[12.5px] font-medium text-[#7A7A85]">
                    Status
                  </span>
                  <div className="inline-flex flex-wrap items-center gap-1 rounded-[8px] bg-[#0E0E12] p-1">
                    {(['New', 'Contacted', 'In Progress', 'Completed'] as EnquiryStatus[]).map(
                      (st) => {
                        const active = selectedEnquiry.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => onUpdateStatus(selectedEnquiry.id, st)}
                            className={`h-7 cursor-pointer rounded-[6px] px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                              active
                                ? 'bg-[#22222C] text-[#F4F4F6]'
                                : 'text-[#8E8E9A] hover:text-[#E4E4EA]'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Metadata */}
                <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-white/[0.07] py-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-[12px] text-[#7A7A85]">Service</dt>
                    <dd className="mt-0.5 text-[14px] font-medium text-[#F4F4F6]">
                      {selectedEnquiry.projectType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#7A7A85]">Estimated Budget</dt>
                    <dd className="mt-0.5 font-mono text-[14px] font-semibold tabular-nums text-[#F5B942]">
                      {selectedEnquiry.budgetRange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#7A7A85]">Email</dt>
                    <dd className="mt-0.5 text-[13.5px]">
                      <a
                        href={`mailto:${selectedEnquiry.email}`}
                        className="text-[#E4E4EA] transition-colors hover:text-[#F5B942]"
                      >
                        {selectedEnquiry.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#7A7A85]">Phone</dt>
                    <dd className="mt-0.5 font-mono text-[13.5px] tabular-nums">
                      <a
                        href={`tel:${selectedEnquiry.phone.replace(/\s+/g, '')}`}
                        className="text-[#E4E4EA] transition-colors hover:text-[#F5B942]"
                      >
                        {selectedEnquiry.phone}
                      </a>
                    </dd>
                  </div>
                </dl>

                {/* Brief */}
                <div className="border-b border-white/[0.07] py-6">
                  <h3 className="text-[12px] font-medium text-[#7A7A85]">
                    Project Brief
                  </h3>
                  <p className="mt-2.5 max-w-[65ch] whitespace-pre-wrap text-[14.5px] leading-[1.7] text-[#E4E4EA]">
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

                {/* Private Notes */}
                <div className="pt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="internal-notes"
                      className="text-[12.5px] font-medium text-[#C8C8D2]"
                    >
                      Internal notes
                    </label>
                    <span className="text-[11.5px] text-[#666672]">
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
                      {savingNotes
                        ? 'Saving...'
                        : notesDirty
                          ? 'Save notes'
                          : 'Saved'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-[13.5px] text-[#7A7A85]">
                Select an enquiry to read the brief.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
