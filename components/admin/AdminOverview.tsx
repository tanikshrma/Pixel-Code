'use client';

import { ArrowUpRight } from 'lucide-react';
import type { CmsData, EnquiryStatus } from '@/lib/cms';
import type { AdminTab } from './AdminSidebar';
import { formatShortDate } from './AdminPrimitives';

interface AdminOverviewProps {
  data: CmsData;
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
  onNavigate,
  onOpenEnquiry,
  onUpdateEnquiryStatus,
}: AdminOverviewProps) {
  const enquiries = data.enquiries || [];
  const totalEnquiries = enquiries.length;
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const inProgressCount = enquiries.filter((e) => e.status === 'In Progress').length;
  const publishedProjects = (data.projects || []).filter(
    (p) => p.published !== false
  ).length;
  const totalProjects = (data.projects || []).length;
  const activeServices = (data.services || []).filter(
    (s) => s.published !== false
  ).length;
  const totalBudgetTiers = (data.services || []).reduce(
    (sum, s) =>
      sum + (s.budgetOptions || []).filter((b) => b.enabled !== false).length,
    0
  );

  const recentEnquiries = enquiries.slice(0, 6);
  const firstName = (data.adminUser?.name || 'Admin').split(' ')[0];

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-7 sm:px-8 sm:py-8">
      {/* Unboxed Greeting */}
      <div className="flex flex-col justify-between gap-2 pb-7 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
            Overview
          </h1>
          <p className="mt-1 text-[14px] text-[#8E8E93]">
            Welcome back, {firstName}. Here is the current state of Pixel &amp; Code.
          </p>
        </div>
        <div className="text-[12.5px] font-mono tabular-nums text-[#71717A]">
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </div>
      </div>

      {/* Single Hairline-Divided 4-Column Metric Strip */}
      <div className="grid grid-cols-2 border-y border-white/[0.07] md:grid-cols-4 md:divide-x md:divide-white/[0.07]">
        <button
          type="button"
          onClick={() => onNavigate('enquiries')}
          className="cursor-pointer py-5 pr-5 text-left transition-colors hover:bg-white/[0.02] md:pr-6"
        >
          <div className="text-[12.5px] text-[#8E8E93]">Open Enquiries</div>
          <div className="mt-2 font-display text-[30px] leading-none font-semibold tabular-nums text-[#F5B942]">
            {newEnquiries}
          </div>
          <div className="mt-2 text-[12px] text-[#5E5E66]">
            {inProgressCount} in progress
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('enquiries')}
          className="cursor-pointer py-5 pl-5 text-left transition-colors hover:bg-white/[0.02] md:px-6"
        >
          <div className="text-[12.5px] text-[#8E8E93]">Total Enquiries</div>
          <div className="mt-2 font-display text-[30px] leading-none font-semibold tabular-nums text-[#EDEDEF]">
            {totalEnquiries}
          </div>
          <div className="mt-2 text-[12px] text-[#5E5E66]">All time submissions</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="cursor-pointer border-t border-white/[0.07] py-5 pr-5 text-left transition-colors hover:bg-white/[0.02] md:border-t-0 md:px-6"
        >
          <div className="text-[12.5px] text-[#8E8E93]">Published Work</div>
          <div className="mt-2 font-display text-[30px] leading-none font-semibold tabular-nums text-[#EDEDEF]">
            {publishedProjects}
          </div>
          <div className="mt-2 text-[12px] text-[#5E5E66]">
            {totalProjects} total projects
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('services')}
          className="cursor-pointer border-t border-white/[0.07] py-5 pl-5 text-left transition-colors hover:bg-white/[0.02] md:border-t-0 md:pl-6"
        >
          <div className="text-[12.5px] text-[#8E8E93]">Active Services</div>
          <div className="mt-2 font-display text-[30px] leading-none font-semibold tabular-nums text-[#EDEDEF]">
            {activeServices}
          </div>
          <div className="mt-2 text-[12px] text-[#5E5E66]">
            {totalBudgetTiers} active budget tiers
          </div>
        </button>
      </div>

      {/* Asymmetric Main Workspace: Recent Enquiries Table + Pipeline & Shortcuts */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Recent Enquiries Table */}
        <section className="lg:col-span-8">
          <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.07]">
            <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
              Recent Enquiries
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="cursor-pointer text-[12.5px] text-[#8E8E93] transition-colors hover:text-[#EDEDEF]"
            >
              View all
            </button>
          </div>

          {recentEnquiries.length === 0 ? (
            <div className="border-b border-white/[0.07] py-12 text-center">
              <p className="text-[14px] text-[#8E8E93]">
                No enquiries yet.
              </p>
              <p className="mt-1 text-[12.5px] text-[#5E5E66]">
                Submissions from your Contact page will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[12px] font-medium text-[#5E5E66]">
                    <th className="py-2.5 pr-4 font-medium">Client</th>
                    <th className="py-2.5 pr-4 font-medium">Service</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Budget</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {recentEnquiries.map((enq) => (
                    <tr
                      key={enq.id}
                      onClick={() => onOpenEnquiry(enq.id)}
                      className="cursor-pointer transition-colors hover:bg-white/[0.025]"
                    >
                      <td className="py-3 pr-4">
                        <div className="text-[13.5px] font-medium text-[#EDEDEF]">
                          {enq.name}
                        </div>
                        <div className="text-[12px] text-[#71717A] truncate max-w-[180px]">
                          {enq.businessName || enq.email}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[13px] text-[#A1A1AA]">
                        {enq.projectType}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-[12.5px] tabular-nums text-[#D4D4D8] whitespace-nowrap">
                        {enq.budgetRange}
                      </td>
                      <td
                        className="py-3 pr-4"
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
                          className="cursor-pointer rounded-[5px] border border-white/[0.08] bg-[#141416] px-2 py-1 text-[12px] text-[#D4D4D8] transition-colors hover:border-white/[0.18] focus:border-[#F5B942]/70 focus:outline-none"
                        >
                          {PIPELINE_ORDER.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 text-right font-mono text-[12px] tabular-nums text-[#71717A] whitespace-nowrap">
                        {formatShortDate(enq.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right: Pipeline Breakdown + Quick Links */}
        <aside className="space-y-10 lg:col-span-4">
          {/* Pipeline Status Distribution */}
          <section>
            <div className="pb-3.5 border-b border-white/[0.07]">
              <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
                Enquiry Pipeline
              </h2>
            </div>

            <div className="mt-4 space-y-3.5">
              {PIPELINE_ORDER.map((status) => {
                const count = enquiries.filter((e) => e.status === status).length;
                const pct =
                  totalEnquiries > 0
                    ? Math.round((count / totalEnquiries) * 100)
                    : 0;
                return (
                  <div key={status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-[#A1A1AA]">{status}</span>
                      <span className="font-mono text-[12px] tabular-nums text-[#EDEDEF]">
                        {count}
                        <span className="ml-1.5 text-[#5E5E66]">{pct}%</span>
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

          {/* Direct Navigation Shortcuts */}
          <section>
            <div className="pb-3.5 border-b border-white/[0.07]">
              <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
                Manage
              </h2>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {[
                {
                  tab: 'services' as AdminTab,
                  label: 'Service Budgets',
                  hint: 'INR ranges for Contact form',
                },
                {
                  tab: 'projects' as AdminTab,
                  label: 'Portfolio Projects',
                  hint: `${totalProjects} case studies`,
                },
                {
                  tab: 'pages' as AdminTab,
                  label: 'Page Copy & Sections',
                  hint: 'Home, About, Contact',
                },
                {
                  tab: 'settings' as AdminTab,
                  label: 'Contact & SEO Metadata',
                  hint: data.settings?.phoneDisplay || 'Global info',
                },
              ].map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="group flex w-full cursor-pointer items-center justify-between py-3 text-left transition-colors"
                >
                  <div>
                    <div className="text-[13.5px] font-medium text-[#D4D4D8] transition-colors group-hover:text-[#F5B942]">
                      {item.label}
                    </div>
                    <div className="text-[12px] text-[#5E5E66]">
                      {item.hint}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#5E5E66] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5B942]" />
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
