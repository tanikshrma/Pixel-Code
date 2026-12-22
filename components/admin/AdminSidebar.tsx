'use client';

import Link from 'next/link';
import {
  BarChart3,
  CheckCircle,
  ExternalLink,
  FolderGit2,
  Globe,
  ImageIcon,
  Layers,
  LogOut,
  Mail,
  Sliders,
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
}

export default function AdminSidebar({
  currentTab,
  onTabChange,
  newEnquiriesCount,
  user,
  onLogout,
}: AdminSidebarProps) {
  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof BarChart3;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: Mail,
      badge: newEnquiriesCount,
    },
    { id: 'services', label: 'Services & Budgets', icon: Layers },
    { id: 'projects', label: 'Our Work', icon: FolderGit2 },
    { id: 'pages', label: 'Pages Content', icon: Sliders },
    { id: 'settings', label: 'Global & SEO', icon: Globe },
    { id: 'media', label: 'Media Assets', icon: ImageIcon },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#111111] flex flex-col justify-between">
      <div>
        <div className="p-6 border-b border-white/10">
          <Link href="/" className="inline-block" target="_blank" title="Open live site">
            <BrandMark showTagline={false} />
          </Link>
          <div className="mt-3 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F5B942]">
              Admin CMS v2.0
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] text-[#A1A1A1] hover:text-[#F5B942] transition-colors"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#161616] text-[#F5B942] border-l-2 border-[#F5B942]'
                    : 'text-[#A1A1A1] hover:text-[#F5F5F5] hover:bg-[#161616]/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 ? (
                  <span className="inline-flex items-center justify-center bg-[#F5B942] text-[#0B0B0B] text-[10.5px] font-bold px-1.5 py-0.5 rounded-full font-mono min-w-5">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10 bg-[#0B0B0B]/40">
        <div className="mb-3">
          <div className="text-[12px] font-semibold text-[#F5F5F5] truncate">
            {user.name}
          </div>
          <div className="text-[11px] font-mono text-[#7A7A7A] truncate">
            {user.email}
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 border border-white/15 px-3 py-2 text-[12px] font-medium text-[#A1A1A1] hover:text-rose-400 hover:border-rose-400/40 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
