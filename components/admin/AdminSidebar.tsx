'use client';

import Link from 'next/link';
import {
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Settings,
  X,
} from 'lucide-react';
import BrandMark from '@/components/BrandMark';

export type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'services'
  | 'projects'
  | 'pages'
  | 'settings'
  | 'media';

interface AdminSidebarProps {
  currentTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  newEnquiriesCount: number;
  user: { email: string; name: string };
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const WORKSPACE_NAV: Array<{
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
];

const CONTENT_NAV: Array<{
  id: AdminTab;
  label: string;
  icon: typeof FileText;
}> = [
  { id: 'projects', label: 'Our Work', icon: FolderOpen },
  { id: 'services', label: 'Services & Budgets', icon: Layers },
  { id: 'pages', label: 'Pages', icon: FileText },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
];

const SYSTEM_NAV: Array<{
  id: AdminTab;
  label: string;
  icon: typeof FileText;
}> = [{ id: 'settings', label: 'Settings & SEO', icon: Settings }];

function SidebarContent({
  currentTab,
  onTabChange,
  newEnquiriesCount,
  user,
  onLogout,
  onCloseMobile,
  isMobileDrawer,
}: AdminSidebarProps & { isMobileDrawer?: boolean }) {
  const handleSelect = (id: AdminTab) => {
    onTabChange(id);
    if (isMobileDrawer) onCloseMobile();
  };

  const renderGroup = (
    heading: string,
    items: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }>
  ) => (
    <div className="space-y-1">
      <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#666672]">
        {heading}
      </div>
      {items.map((item) => {
        const Icon = item.icon;
        const active = currentTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelect(item.id)}
            className={`group flex h-9.5 w-full cursor-pointer items-center justify-between rounded-[8px] px-3 text-[13.5px] transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#1D1D24] font-medium text-[#F4F4F6] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                : 'font-normal text-[#9A9AA6] hover:bg-white/[0.04] hover:text-[#E4E4EA]'
            }`}
          >
            <span className="inline-flex min-w-0 items-center gap-2.5">
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  active
                    ? 'text-[#F5B942]'
                    : 'text-[#6E6E7A] group-hover:text-[#B8B8C4]'
                }`}
                strokeWidth={1.75}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {item.id === 'enquiries' && newEnquiriesCount > 0 ? (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[5px] bg-[#F5B942]/15 px-1.5 font-mono text-[11px] font-semibold tabular-nums text-[#F5B942]">
                {newEnquiriesCount}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );

  const initials = (user.name || 'TS')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between bg-[#101014]">
      <div>
        <div className="flex h-[60px] items-center justify-between border-b border-white/[0.08] px-5">
          <Link
            href="/"
            target="_blank"
            className="inline-flex min-w-0 items-center"
            title="Open live website"
          >
            <BrandMark size="sm" />
          </Link>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[#9A9AA6] hover:bg-white/[0.06] hover:text-[#F4F4F6]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <nav
          aria-label="Admin navigation"
          className="space-y-6 px-3.5 py-6"
        >
          {renderGroup('Workspace', WORKSPACE_NAV)}
          {renderGroup('Content', CONTENT_NAV)}
          {renderGroup('System', SYSTEM_NAV)}
        </nav>
      </div>

      <div className="border-t border-white/[0.08] p-3.5">
        <div className="flex items-center justify-between gap-2.5 rounded-[10px] bg-[#16161C] px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#F5B942]/15 font-display text-[11.5px] font-semibold text-[#F5B942]">
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[13px] font-medium text-[#F4F4F6]">
                {user.name || 'Studio Admin'}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-[#7A7A85]">
                {user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-[#7A7A85] transition-colors hover:bg-white/[0.07] hover:text-[#F4F4F6]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSidebar(props: AdminSidebarProps) {
  return (
    <>
      <aside className="hidden lg:block lg:w-[256px] lg:shrink-0 lg:border-r lg:border-white/[0.08] lg:sticky lg:top-0 lg:h-screen">
        <SidebarContent {...props} />
      </aside>

      {props.mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={props.onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-[272px] border-r border-white/[0.1] shadow-2xl">
            <SidebarContent {...props} isMobileDrawer />
          </aside>
        </div>
      ) : null}
    </>
  );
}
