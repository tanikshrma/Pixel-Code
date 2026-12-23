'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  FolderOpen,
  Inbox,
  Layers,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { CmsData, EnquiryStatus } from '@/lib/cms';
import type { AdminTab } from './AdminSidebar';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  formatShortDate,
  SURFACE_CLASS,
} from './AdminPrimitives';

interface AdminOverviewProps {
  data: CmsData;
  adminName?: string;
  onNavigate: (tab: AdminTab) => void;
  onOpenEnquiry: (id: string) => void;
  onUpdateEnquiryStatus: (id: string, status: EnquiryStatus) => Promise<void>;
}

const PIPELINE_ORDER: EnquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Completed',
];

const PIPELINE_BAR_COLOR: Record<EnquiryStatus, string> = {
  New: 'bg-[#F5B942]',
  Contacted: 'bg-sky-400',
  'In Progress': 'bg-indigo-300',
  Completed: 'bg-emerald-400',
};

export default function AdminOverview({
  data,
  adminName,
  onNavigate,
  onOpenEnquiry,
  onUpdateEnquiryStatus,
}: AdminOverviewProps) {
  const enquiries = data.enquiries || [];
  const projects = data.projects || [];
  const services = data.services || [];

  const totalEnquiries = enquiries.length;
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const inProgressCount = enquiries.filter((e) => e.status === 'In Progress').length;
  const completedCount = enquiries.filter((e) => e.status === 'Completed').length;

  const publishedProjects = projects.filter((p) => p.published !== false);
  const totalProjects = projects.length;
  const activeServices = services.filter((s) => s.published !== false).length;
  const totalBudgetTiers = services.reduce(
    (sum, s) =>
      sum + (s.budgetOptions || []).filter((b) => b.enabled !== false).length,
    0
  );

  const recentEnquiries = enquiries.slice(0, 6);
  const featuredPortfolio = [...publishedProjects]
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .slice(0, 6);

  // Real category breakdown derived strictly from published/all projects
  const categoryMap = new Map<string, number>();
  for (const p of projects) {
    const key = p.filterGroup || p.category || 'Other';
    categoryMap.set(key, (categoryMap.get(key) || 0) + 1);
  }
  const categoryBreakdown = Array.from(categoryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const firstName = (adminName || 'Admin').split(' ')[0];

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8 sm:py-8">
      {/* Executive Header */}
      <div className="flex flex-col justify-between gap-4 pb-7 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#F4F4F6]">
            Overview
          </h1>
          <p className="mt-1 text-[14px] text-[#9A9AA6]">
            Welcome back, {firstName}. Live summary for{' '}
            <span className="text-[#D4D4DC]">{data.settings?.siteName || 'Pixel & Code'}</span>
            <span className="mx-2 text-[#4E4E5A]">·</span>
            <span className="font-mono text-[12.5px] tabular-nums text-[#7A7A85]">
              {todayLabel}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('enquiries')}
            className={BTN_SECONDARY}
          >
            <Inbox className="h-3.5 w-3.5" />
            <span>Enquiries</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className={BTN_PRIMARY}
          >
            <Plus className="h-4 w-4" />
            <span>Manage Work</span>
          </button>
        </div>
      </div>

      {/* 4-Column Single-Elevation Metric Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('enquiries')}
          className={`${SURFACE_CLASS} group cursor-pointer p-5 text-left transition-colors hover:border-white/[0.15] hover:bg-[#17171C]`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#9A9AA6]">
              New Enquiries
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F5B942]/12 text-[#F5B942]">
              <Inbox className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 font-display text-[32px] leading-none font-semibold tabular-nums text-[#F5B942]">
            {newEnquiries}
          </div>
          <div className="mt-2.5 text-[12px] text-[#7A7A85]">
            {inProgressCount} in progress · {completedCount} completed
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('enquiries')}
          className={`${SURFACE_CLASS} group cursor-pointer p-5 text-left transition-colors hover:border-white/[0.15] hover:bg-[#17171C]`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#9A9AA6]">
              Total Enquiries
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/[0.05] text-[#B8B8C4]">
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 font-display text-[32px] leading-none font-semibold tabular-nums text-[#F4F4F6]">
            {totalEnquiries}
          </div>
          <div className="mt-2.5 text-[12px] text-[#7A7A85]">
            {totalEnquiries === 0
              ? 'Waiting for first submission'
              : 'Submitted via Contact form'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className={`${SURFACE_CLASS} group cursor-pointer p-5 text-left transition-colors hover:border-white/[0.15] hover:bg-[#17171C]`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#9A9AA6]">
              Published Work
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/[0.05] text-[#B8B8C4]">
              <FolderOpen className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 font-display text-[32px] leading-none font-semibold tabular-nums text-[#F4F4F6]">
            {publishedProjects.length}
          </div>
          <div className="mt-2.5 text-[12px] text-[#7A7A85]">
            {totalProjects} total case {totalProjects === 1 ? 'study' : 'studies'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('services')}
          className={`${SURFACE_CLASS} group cursor-pointer p-5 text-left transition-colors hover:border-white/[0.15] hover:bg-[#17171C]`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#9A9AA6]">
              Active Services
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/[0.05] text-[#B8B8C4]">
              <Layers className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 font-display text-[32px] leading-none font-semibold tabular-nums text-[#F4F4F6]">
            {activeServices}
          </div>
          <div className="mt-2.5 text-[12px] text-[#7A7A85]">
            {totalBudgetTiers} active INR budget tiers
          </div>
        </button>
      </div>

      {/* Main Asymmetric Workspace */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Enquiries + Selected Portfolio Preview */}
        <div className="space-y-6 lg:col-span-8">
          {/* Recent Enquiries Panel */}
          <section className={SURFACE_CLASS}>
            <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
              <div>
                <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
                  Recent Enquiries
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#7A7A85]">
                  Live project briefs submitted through your website.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('enquiries')}
                className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-[#9A9AA6] transition-colors hover:text-[#F5B942] whitespace-nowrap"
              >
                <span>Open inbox</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {recentEnquiries.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-white/[0.04] text-[#8E8E9A]">
                  <Inbox className="h-5 w-5" strokeWidth={1.6} />
                </div>
                <h3 className="mt-4 font-display text-[15px] font-semibold text-[#F4F4F6]">
                  No enquiries yet
                </h3>
                <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-[#8E8E9A]">
                  When a visitor fills out your Contact form, their real project brief will appear here automatically.
                </p>
                <Link
                  href="/contact"
                  target="_blank"
                  className={`${BTN_SECONDARY} mt-5 h-8 text-[12.5px]`}
                >
                  <span>Preview contact form</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-[11.5px] font-medium uppercase tracking-[0.04em] text-[#7A7A85]">
                      <th className="py-3 pr-4 pl-6 font-medium">Client</th>
                      <th className="py-3 pr-4 font-medium">Service</th>
                      <th className="py-3 pr-4 font-medium text-right">Budget</th>
                      <th className="py-3 pr-4 font-medium">Status</th>
                      <th className="py-3 pr-6 text-right font-medium">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {recentEnquiries.map((enq) => (
                      <tr
                        key={enq.id}
                        onClick={() => onOpenEnquiry(enq.id)}
                        className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="py-3.5 pr-4 pl-6">
                          <div className="text-[13.5px] font-medium text-[#F4F4F6]">
                            {enq.name}
                          </div>
                          <div className="mt-0.5 max-w-[190px] truncate text-[12px] text-[#7A7A85]">
                            {enq.businessName || enq.email}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 text-[13px] text-[#B8B8C4]">
                          {enq.projectType}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono text-[12.5px] tabular-nums text-[#E4E4EA] whitespace-nowrap">
                          {enq.budgetRange}
                        </td>
                        <td
                          className="py-3.5 pr-4"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            aria-label={`Status for ${enq.name}`}
                            value={enq.status}
                            onChange={(e) =>
                              onUpdateEnquiryStatus(
                                enq.id,
                                e.target.value as EnquiryStatus
                              )
                            }
                            className="cursor-pointer rounded-[6px] border border-white/[0.1] bg-[#0E0E12] px-2.5 py-1 text-[12px] font-medium text-[#E4E4EA] transition-colors hover:border-white/[0.2] focus:border-[#F5B942]/75 focus:outline-none"
                          >
                            {PIPELINE_ORDER.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 pr-6 text-right font-mono text-[12px] tabular-nums text-[#7A7A85] whitespace-nowrap">
                          {formatShortDate(enq.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Featured Portfolio Snapshot (Real CMS Projects) */}
          <section className={SURFACE_CLASS}>
            <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
              <div>
                <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
                  Live Portfolio
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#7A7A85]">
                  Showing {featuredPortfolio.length} of {publishedProjects.length} published projects.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-[#9A9AA6] transition-colors hover:text-[#F5B942] whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {featuredPortfolio.length === 0 ? (
              <div className="px-6 py-10 text-center text-[13px] text-[#7A7A85]">
                No published projects yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                {featuredPortfolio.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onNavigate('projects')}
                    className="group cursor-pointer text-left"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden rounded-[8px] bg-[#0E0E12]">
                      {proj.imageSrc ? (
                        <Image
                          src={proj.imageSrc}
                          alt={proj.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 240px"
                          referrerPolicy="no-referrer"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : null}
                    </div>
                    <div className="mt-2.5 flex items-baseline justify-between gap-2">
                      <span className="truncate text-[13px] font-medium text-[#E4E4EA] transition-colors group-hover:text-[#F5B942]">
                        {proj.title}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#666672]">
                        {proj.index}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-[#7A7A85]">
                      {proj.filterGroup || proj.category}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Pipeline + Portfolio Mix + Shortcuts */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Enquiry Pipeline */}
          <section className={`${SURFACE_CLASS} p-5`}>
            <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
              Enquiry Pipeline
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#7A7A85]">
              Breakdown by current workflow stage.
            </p>

            <div className="mt-5 space-y-4">
              {PIPELINE_ORDER.map((status) => {
                const count = enquiries.filter((e) => e.status === status).length;
                const pct =
                  totalEnquiries > 0
                    ? Math.round((count / totalEnquiries) * 100)
                    : 0;
                return (
                  <div key={status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-[#C8C8D2]">{status}</span>
                      <span className="font-mono text-[12px] tabular-nums text-[#F4F4F6]">
                        {count}
                        <span className="ml-1.5 text-[#666672]">{pct}%</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${PIPELINE_BAR_COLOR[status]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Portfolio Mix (Real CMS Data) */}
          <section className={`${SURFACE_CLASS} p-5`}>
            <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
              Portfolio Mix
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#7A7A85]">
              Distribution across {totalProjects} live projects.
            </p>

            <div className="mt-5 space-y-3.5">
              {categoryBreakdown.map(([category, count], idx) => {
                const pct =
                  totalProjects > 0
                    ? Math.round((count / totalProjects) * 100)
                    : 0;
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="truncate text-[#C8C8D2]">{category}</span>
                      <span className="shrink-0 font-mono text-[12px] tabular-nums text-[#9A9AA6]">
                        {count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${
                          idx === 0 ? 'bg-[#F5B942]' : 'bg-white/30'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quick Controls */}
          <section className={SURFACE_CLASS}>
            <div className="border-b border-white/[0.07] px-5 py-4">
              <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
                Quick Access
              </h2>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {[
                {
                  tab: 'services' as AdminTab,
                  label: 'Service Budgets',
                  hint: `${totalBudgetTiers} active INR ranges`,
                },
                {
                  tab: 'pages' as AdminTab,
                  label: 'Page Copy & Sections',
                  hint: 'Home, About & Contact',
                },
                {
                  tab: 'media' as AdminTab,
                  label: 'Media Library',
                  hint: 'Manage project assets',
                },
                {
                  tab: 'settings' as AdminTab,
                  label: 'Settings & SEO',
                  hint: data.settings?.email || 'Contact details',
                },
              ].map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="group flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-white/[0.025]"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-[#E4E4EA] transition-colors group-hover:text-[#F5B942]">
                      {item.label}
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-[#7A7A85]">
                      {item.hint}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#666672] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5B942]" />
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
