'use client';

import {
  ArrowRight,
  Clock,
  ExternalLink,
  FolderGit2,
  Layers,
  Mail,
  Plus,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type { CmsData, EnquiryStatus } from '@/lib/cms';
import type { AdminTab } from './AdminSidebar';

interface AdminOverviewProps {
  data: CmsData;
  onNavigate: (tab: AdminTab) => void;
  onUpdateEnquiryStatus: (id: string, status: EnquiryStatus) => Promise<void>;
}

export default function AdminOverview({
  data,
  onNavigate,
  onUpdateEnquiryStatus,
}: AdminOverviewProps) {
  const enquiries = data.enquiries || [];
  const totalEnquiries = enquiries.length;
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const totalProjects = (data.projects || []).length;
  const publishedProjects = (data.projects || []).filter(
    (p) => p.published !== false
  ).length;
  const activeServices = (data.services || []).filter(
    (s) => s.published !== false
  ).length;

  const recentEnquiries = enquiries.slice(0, 5);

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
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="border border-white/10 bg-[#161616] p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5B942]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Studio Management Hub</span>
          </div>
          <h1 className="mt-2 font-display text-[26px] font-semibold text-[#F5F5F5]">
            Welcome back, {data.adminUser.name}
          </h1>
          <p className="mt-1 text-[14px] text-[#A1A1A1] max-w-xl">
            Live overview of website inquiries, services &amp; dynamic budgets,
            portfolio projects, and global website settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('enquiries')}
            className="inline-flex cursor-pointer items-center gap-2 bg-[#F5B942] px-4 py-2.5 text-[13px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966] transition-colors"
          >
            <Mail className="h-4 w-4" />
            <span>View Inquiries ({newEnquiries} New)</span>
          </button>
          <a
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-[13px] font-medium text-[#F5F5F5] hover:border-[#F5B942] hover:text-[#F5B942] transition-colors"
          >
            <span>Preview Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('enquiries')}
          className="border border-white/10 bg-[#111111] p-5 cursor-pointer hover:border-[#F5B942]/50 transition-colors"
        >
          <div className="flex items-center justify-between text-[#A1A1A1]">
            <span className="text-[12.5px] font-medium">New Enquiries</span>
            <div className="flex h-8 w-8 items-center justify-center bg-[#F5B942]/10 text-[#F5B942]">
              <Mail className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-display text-[28px] font-bold text-[#F5B942] font-mono">
            {newEnquiries}
          </div>
          <div className="mt-1 text-[11.5px] text-[#7A7A7A]">
            Out of {totalEnquiries} total received
          </div>
        </div>

        <div
          onClick={() => onNavigate('enquiries')}
          className="border border-white/10 bg-[#111111] p-5 cursor-pointer hover:border-white/30 transition-colors"
        >
          <div className="flex items-center justify-between text-[#A1A1A1]">
            <span className="text-[12.5px] font-medium">Total Enquiries</span>
            <div className="flex h-8 w-8 items-center justify-center bg-white/5 text-[#E5E5E5]">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-display text-[28px] font-bold text-[#F5F5F5] font-mono">
            {totalEnquiries}
          </div>
          <div className="mt-1 text-[11.5px] text-[#7A7A7A]">
            Stored securely in CMS database
          </div>
        </div>

        <div
          onClick={() => onNavigate('projects')}
          className="border border-white/10 bg-[#111111] p-5 cursor-pointer hover:border-white/30 transition-colors"
        >
          <div className="flex items-center justify-between text-[#A1A1A1]">
            <span className="text-[12.5px] font-medium">Portfolio Projects</span>
            <div className="flex h-8 w-8 items-center justify-center bg-white/5 text-[#E5E5E5]">
              <FolderGit2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-display text-[28px] font-bold text-[#F5F5F5] font-mono">
            {totalProjects}
          </div>
          <div className="mt-1 text-[11.5px] text-emerald-400">
            {publishedProjects} live on /work
          </div>
        </div>

        <div
          onClick={() => onNavigate('services')}
          className="border border-white/10 bg-[#111111] p-5 cursor-pointer hover:border-white/30 transition-colors"
        >
          <div className="flex items-center justify-between text-[#A1A1A1]">
            <span className="text-[12.5px] font-medium">Active Services</span>
            <div className="flex h-8 w-8 items-center justify-center bg-white/5 text-[#E5E5E5]">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-display text-[28px] font-bold text-[#F5F5F5] font-mono">
            {activeServices}
          </div>
          <div className="mt-1 text-[11.5px] text-[#7A7A7A]">
            Dynamic INR budget tiers active
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="border border-white/10 bg-[#111111] p-6">
        <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5] mb-4">
          Quick Management Shortcuts
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="flex items-center justify-between p-3.5 border border-white/10 bg-[#161616] text-left hover:border-[#F5B942] transition-colors cursor-pointer group"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F5F5F5] group-hover:text-[#F5B942]">
                Configure Budgets
              </div>
              <div className="text-[11.5px] text-[#7A7A7A]">
                Edit service INR ranges
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#7A7A7A] group-hover:text-[#F5B942]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="flex items-center justify-between p-3.5 border border-white/10 bg-[#161616] text-left hover:border-[#F5B942] transition-colors cursor-pointer group"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F5F5F5] group-hover:text-[#F5B942]">
                Add New Project
              </div>
              <div className="text-[11.5px] text-[#7A7A7A]">
                Publish portfolio work
              </div>
            </div>
            <Plus className="h-4 w-4 text-[#7A7A7A] group-hover:text-[#F5B942]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('pages')}
            className="flex items-center justify-between p-3.5 border border-white/10 bg-[#161616] text-left hover:border-[#F5B942] transition-colors cursor-pointer group"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F5F5F5] group-hover:text-[#F5B942]">
                Edit Page Content
              </div>
              <div className="text-[11.5px] text-[#7A7A7A]">
                Home, About, Contact
              </div>
            </div>
            <Sliders className="h-4 w-4 text-[#7A7A7A] group-hover:text-[#F5B942]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex items-center justify-between p-3.5 border border-white/10 bg-[#161616] text-left hover:border-[#F5B942] transition-colors cursor-pointer group"
          >
            <div>
              <div className="text-[13px] font-medium text-[#F5F5F5] group-hover:text-[#F5B942]">
                Global &amp; SEO Settings
              </div>
              <div className="text-[11.5px] text-[#7A7A7A]">
                Phone, email &amp; meta
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#7A7A7A] group-hover:text-[#F5B942]" />
          </button>
        </div>
      </div>

      {/* Recent Enquiries Strip */}
      <div className="border border-white/10 bg-[#111111] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5]">
              Recent Project Enquiries
            </h2>
            <p className="text-[12.5px] text-[#A1A1A1]">
              Latest briefs received from potential clients
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('enquiries')}
            className="text-[13px] text-[#F5B942] hover:underline font-medium cursor-pointer"
          >
            View All ({totalEnquiries}) &rarr;
          </button>
        </div>

        {recentEnquiries.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-white/10 text-[#7A7A7A] text-[13px]">
            No inquiries recorded yet. Test submissions from the Contact page will appear here.
          </div>
        ) : (
          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {recentEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-[14.5px] text-[#F5F5F5]">
                      {enq.name}
                    </span>
                    {enq.businessName && (
                      <span className="text-[12px] text-[#A1A1A1]">
                        &bull; {enq.businessName}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 text-[11px] font-mono border ${getStatusBadge(
                        enq.status
                      )}`}
                    >
                      {enq.status}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[12.5px] text-[#A1A1A1]">
                    <span>{enq.email}</span>
                    <span>&bull;</span>
                    <span className="font-mono">{enq.phone}</span>
                    <span>&bull;</span>
                    <span className="text-[#F5B942]">{enq.projectType}</span>
                    <span>&bull;</span>
                    <span className="font-mono">{enq.budgetRange}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      onUpdateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                    }
                    className="border border-white/15 bg-[#0B0B0B] px-2.5 py-1.5 text-[12px] text-[#F5F5F5] focus:border-[#F5B942] focus:outline-none"
                  >
                    <option value="New">Status: New</option>
                    <option value="Contacted">Status: Contacted</option>
                    <option value="In Progress">Status: In Progress</option>
                    <option value="Completed">Status: Completed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
