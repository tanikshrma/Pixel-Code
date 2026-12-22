'use client';

import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Copy,
  Mail,
  Phone,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import type { CmsEnquiry, EnquiryStatus } from '@/lib/cms';

interface AdminEnquiriesProps {
  enquiries: CmsEnquiry[];
  onUpdateStatus: (id: string, status: EnquiryStatus) => Promise<void>;
  onUpdateNotes: (id: string, notes: string) => Promise<void>;
  onDeleteEnquiry: (id: string) => Promise<void>;
}

export default function AdminEnquiries({
  enquiries,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteEnquiry,
}: AdminEnquiriesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState<CmsEnquiry | null>(
    enquiries[0] || null
  );
  const [activeNotes, setActiveNotes] = useState<string>(
    enquiries[0]?.internalNotes || ''
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savingNotes, setSavingNotes] = useState(false);

  // Extract unique services from inquiries for filter
  const uniqueServices = Array.from(
    new Set(enquiries.map((e) => e.projectType).filter(Boolean))
  );

  const filtered = enquiries.filter((e) => {
    const matchesStatus =
      statusFilter === 'All' || e.status === statusFilter;
    const matchesService =
      serviceFilter === 'All' || e.projectType === serviceFilter;
    const matchesSearch =
      !searchTerm ||
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.businessName &&
        e.businessName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      e.projectDetails.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesService && matchesSearch;
  });

  const handleSelect = (enq: CmsEnquiry) => {
    setSelectedEnquiry(enq);
    setActiveNotes(enq.internalNotes || '');
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setSavingNotes(true);
    await onUpdateNotes(selectedEnquiry.id, activeNotes);
    setSavingNotes(false);
  };

  const handleCopyDetails = async (enq: CmsEnquiry) => {
    const text = [
      `Enquiry from ${enq.name}`,
      `Email: ${enq.email}`,
      `Phone: ${enq.phone}`,
      `Business: ${enq.businessName || 'N/A'}`,
      `Service: ${enq.projectType}`,
      `Budget: ${enq.budgetRange}`,
      `Details: ${enq.projectDetails}`,
      `Received: ${new Date(enq.createdAt).toLocaleString()}`,
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setCopiedId(enq.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'New':
        return 'border-[#F5B942]/40 bg-[#F5B942]/10 text-[#F5B942]';
      case 'Contacted':
        return 'border-sky-400/40 bg-sky-400/10 text-sky-400';
      case 'In Progress':
        return 'border-purple-400/40 bg-purple-400/10 text-purple-400';
      case 'Completed':
        return 'border-emerald-400/40 bg-emerald-400/10 text-emerald-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="border border-white/10 bg-[#111111] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-[22px] font-semibold text-[#F5F5F5]">
              Project Enquiries ({enquiries.length})
            </h1>
            <p className="text-[13px] text-[#A1A1A1]">
              Manage prospective client inquiries, change statuses, and track internal notes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Box */}
            <div className="relative min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 text-[#7A7A7A]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search inquiries..."
                className="w-full border border-white/15 bg-[#0B0B0B] pl-9 pr-3 py-2 text-[13px] text-[#F5F5F5] placeholder:text-[#666666] focus:border-[#F5B942] focus:outline-none"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5] focus:border-[#F5B942] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="New">Status: New</option>
              <option value="Contacted">Status: Contacted</option>
              <option value="In Progress">Status: In Progress</option>
              <option value="Completed">Status: Completed</option>
            </select>

            {/* Service Filter */}
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5] focus:border-[#F5B942] focus:outline-none"
            >
              <option value="All">All Services</option>
              {uniqueServices.map((svc) => (
                <option key={svc} value={svc}>
                  {svc}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* List Column */}
        <div className="lg:col-span-5 border border-white/10 bg-[#111111] overflow-hidden flex flex-col h-[700px]">
          <div className="p-4 border-b border-white/10 bg-[#161616] flex items-center justify-between text-[12px] font-mono text-[#A1A1A1] uppercase tracking-wider">
            <span>Inquiry List ({filtered.length})</span>
            <span>Sorted by Recent</span>
          </div>

          <div className="divide-y divide-white/10 overflow-y-auto flex-1">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#7A7A7A]">
                No matching inquiries found.
              </div>
            ) : (
              filtered.map((enq) => {
                const isSelected = selectedEnquiry?.id === enq.id;
                return (
                  <div
                    key={enq.id}
                    onClick={() => handleSelect(enq)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#1a1a1a] border-l-2 border-[#F5B942]'
                        : 'hover:bg-[#161616]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[14px] text-[#F5F5F5] truncate">
                        {enq.name}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 text-[10.5px] font-mono border ${getStatusBadge(
                          enq.status
                        )}`}
                      >
                        {enq.status}
                      </span>
                    </div>

                    {enq.businessName && (
                      <div className="mt-0.5 text-[12px] text-[#A1A1A1] truncate">
                        {enq.businessName}
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="text-[#F5B942] truncate max-w-[160px]">
                        {enq.projectType}
                      </span>
                      <span className="text-[#666666]">&bull;</span>
                      <span className="font-mono text-[#A1A1A1]">{enq.budgetRange}</span>
                    </div>

                    <div className="mt-2 text-[11.5px] text-[#7A7A7A] line-clamp-1">
                      {enq.projectDetails}
                    </div>

                    <div className="mt-2 text-[10.5px] font-mono text-[#666666]">
                      {new Date(enq.createdAt).toLocaleDateString()} at{' '}
                      {new Date(enq.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Details & Notes Column */}
        <div className="lg:col-span-7 border border-white/10 bg-[#111111] p-6 flex flex-col justify-between h-[700px] overflow-y-auto">
          {selectedEnquiry ? (
            <div className="space-y-6">
              {/* Header with Status Selector */}
              <div className="border-b border-white/10 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="font-display text-[20px] font-bold text-[#F5F5F5]">
                      {selectedEnquiry.name}
                    </h2>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-mono border ${getStatusBadge(
                        selectedEnquiry.status
                      )}`}
                    >
                      {selectedEnquiry.status}
                    </span>
                  </div>
                  {selectedEnquiry.businessName && (
                    <p className="mt-0.5 text-[13px] text-[#F5B942]">
                      {selectedEnquiry.businessName}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedEnquiry.status}
                    onChange={(e) =>
                      onUpdateStatus(
                        selectedEnquiry.id,
                        e.target.value as EnquiryStatus
                      )
                    }
                    className="border border-white/20 bg-[#0B0B0B] px-3 py-1.5 text-[12.5px] text-[#F5F5F5] font-medium focus:border-[#F5B942] focus:outline-none"
                  >
                    <option value="New">Mark: New</option>
                    <option value="Contacted">Mark: Contacted</option>
                    <option value="In Progress">Mark: In Progress</option>
                    <option value="Completed">Mark: Completed</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleCopyDetails(selectedEnquiry)}
                    title="Copy full brief"
                    className="border border-white/20 bg-[#0B0B0B] p-2 text-[#A1A1A1] hover:text-[#F5B942] hover:border-[#F5B942] transition-colors cursor-pointer"
                  >
                    {copiedId === selectedEnquiry.id ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteEnquiry(selectedEnquiry.id)}
                    title="Delete enquiry"
                    className="border border-white/20 bg-[#0B0B0B] p-2 text-[#A1A1A1] hover:text-rose-400 hover:border-rose-400/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Contact Information Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-white/10 bg-[#0B0B0B] p-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase text-[#7A7A7A]">
                    <Mail className="h-3.5 w-3.5 text-[#F5B942]" />
                    <span>Email Address</span>
                  </div>
                  <a
                    href={`mailto:${selectedEnquiry.email}`}
                    className="mt-1 block text-[13.5px] text-[#F5F5F5] hover:text-[#F5B942] transition-colors truncate"
                  >
                    {selectedEnquiry.email}
                  </a>
                </div>

                <div className="border border-white/10 bg-[#0B0B0B] p-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase text-[#7A7A7A]">
                    <Phone className="h-3.5 w-3.5 text-[#F5B942]" />
                    <span>Phone Number</span>
                  </div>
                  <a
                    href={`tel:${selectedEnquiry.phone.replace(/\s+/g, '')}`}
                    className="mt-1 block font-mono text-[13.5px] text-[#F5F5F5] hover:text-[#F5B942] transition-colors"
                  >
                    {selectedEnquiry.phone}
                  </a>
                </div>

                <div className="border border-white/10 bg-[#0B0B0B] p-3.5">
                  <div className="text-[11px] font-mono uppercase text-[#7A7A7A]">
                    Selected Service
                  </div>
                  <div className="mt-1 text-[13.5px] font-medium text-[#F5B942]">
                    {selectedEnquiry.projectType}
                  </div>
                </div>

                <div className="border border-white/10 bg-[#0B0B0B] p-3.5">
                  <div className="text-[11px] font-mono uppercase text-[#7A7A7A]">
                    Budget Selected (INR)
                  </div>
                  <div className="mt-1 font-mono text-[13.5px] font-semibold text-[#F5F5F5]">
                    {selectedEnquiry.budgetRange}
                  </div>
                </div>
              </div>

              {/* Project Requirements Full Text */}
              <div className="border border-white/10 bg-[#0B0B0B] p-4">
                <div className="text-[11px] font-mono uppercase text-[#7A7A7A] mb-2">
                  Project Brief &amp; Requirements
                </div>
                <div className="text-[13.5px] leading-[1.7] text-[#D4D4D4] whitespace-pre-wrap">
                  {selectedEnquiry.projectDetails}
                </div>
              </div>

              {/* Internal Notes Section */}
              <div className="border border-white/10 bg-[#161616] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-mono uppercase text-[#F5B942]">
                    Internal Studio Notes
                  </span>
                  <span className="text-[11px] text-[#7A7A7A]">
                    Only visible to Admin
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={activeNotes}
                  onChange={(e) => setActiveNotes(e.target.value)}
                  placeholder="Record phone call outcomes, deliverables discussed, pricing quotes, or follow-up dates..."
                  className="w-full border border-white/15 bg-[#0B0B0B] p-3 text-[13px] text-[#F5F5F5] placeholder:text-[#666666] focus:border-[#F5B942] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                    className="cursor-pointer bg-[#F5B942] px-4 py-1.5 text-[12.5px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966] transition-colors disabled:opacity-60"
                  >
                    {savingNotes ? 'Saving Notes...' : 'Save Internal Notes'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-[#7A7A7A] text-[13px]">
              Select an enquiry from the left list to view details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
