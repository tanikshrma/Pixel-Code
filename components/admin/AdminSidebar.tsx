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
  { id: 'projects', label: 'Our Work', icon: FolderOpen },
  { id: 'services', label: 'Services & Budgets', icon: Layers },
];

const SITE_NAV: Array<{
  id: AdminTab;
  label: string;
  icon: typeof FileText;
}> = [
  { id: 'pages', label: 'Pages', icon: FileText },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'settings', label: 'Settings & SEO', icon: Settings },
];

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
    <div className="space-y-0.5">
      <div className="px-2.5 pb-1.5 text-[11.5px] font-medium text-[#5E5E66]">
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
            className={`flex h-9 w-full cursor-pointer items-center justify-between rounded-[6px] px-2.5 text-[13.5px] transition-colors whitespace-nowrap ${
              active
                ? 'bg-white/[0.07] font-medium text-[#EDEDEF]'
                : 'font-normal text-[#8E8E93] hover:bg-white/[0.035] hover:text-[#D4D4D8]'
            }`}
          >
            <span className="inline-flex min-w-0 items-center gap-2.5">
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-[#F5B942]' : 'text-[#71717A]'
                }`}
                strokeWidth={1.75}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {item.id === 'enquiries' && newEnquiriesCount > 0 ? (
              <span className="font-mono text-[11.5px] tabular-nums text-[#F5B942]">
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
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between bg-[#0E0E10]">
      <div>
        <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-4">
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
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#8E8E93] hover:bg-white/[0.06] hover:text-[#EDEDEF]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <nav
          aria-label="Admin navigation"
          className="space-y-6 px-3 py-5"
        >
          {renderGroup('Workspace', WORKSPACE_NAV)}
          {renderGroup('Site', SITE_NAV)}
        </nav>
      </div>

      <div className="border-t border-white/[0.07] p-3">
        <div className="flex items-center justify-between gap-2 rounded-[6px] px-2 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] font-display text-[11px] font-semibold text-[#EDEDEF]">
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[12.5px] font-medium text-[#EDEDEF]">
                {user.name}
              </div>
              <div className="truncate text-[11px] text-[#71717A]">
                {user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[#71717A] transition-colors hover:bg-white/[0.06] hover:text-[#EDEDEF]"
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
      {/* Desktop Fixed Rail */}
      <aside className="hidden lg:block lg:w-60 lg:shrink-0 lg:border-r lg:border-white/[0.07] lg:sticky lg:top-0 lg:h-screen">
        <SidebarContent {...props} />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {props.mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={props.onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-[264px] border-r border-white/[0.09] shadow-2xl">
            <SidebarContent {...props} isMobileDrawer />
          </aside>
        </div>
      ) : null}
    </>
  );
}
