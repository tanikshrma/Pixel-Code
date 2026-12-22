'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ExternalLink, Menu, RefreshCw } from 'lucide-react';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminSidebar, { type AdminTab } from '@/components/admin/AdminSidebar';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminEnquiries from '@/components/admin/AdminEnquiries';
import AdminServices from '@/components/admin/AdminServices';
import AdminProjects from '@/components/admin/AdminProjects';
import AdminPages from '@/components/admin/AdminPages';
import AdminSettings from '@/components/admin/AdminSettings';
import AdminMedia from '@/components/admin/AdminMedia';
import { AdminToast, type ToastMessage } from '@/components/admin/AdminPrimitives';
import type {
  CmsData,
  CmsService,
  CmsProject,
  CmsPages,
  CmsGlobalSettings,
  CmsBudgetOption,
  EnquiryStatus,
} from '@/lib/cms';

const TAB_TITLES: Record<AdminTab, string> = {
  overview: 'Overview',
  enquiries: 'Enquiries',
  projects: 'Our Work',
  services: 'Services & Budgets',
  pages: 'Pages',
  media: 'Media Library',
  settings: 'Settings & SEO',
};

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<{ email: string; name: string }>({
    email: 'studio.pixelncode@gmail.com',
    name: 'Tanik Sharma',
  });
  const [currentTab, setCurrentTab] = useState<AdminTab>('overview');
  const [focusedEnquiryId, setFocusedEnquiryId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmsData, setCmsData] = useState<CmsData | null>(null);
  const [emailDelivery, setEmailDelivery] = useState<{
    configured: boolean;
    host: string;
    port: number;
  } | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, tone });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const loadAllData = useCallback(
    async (activeToken?: string, options?: { silent?: boolean }) => {
      const silent = Boolean(options?.silent);
      if (silent) {
        setRefreshing(true);
      } else {
        setLoadingData(true);
      }

      const authToken =
        activeToken ||
        token ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('pxc_admin_token')
          : '') ||
        '';
      const authHdr = {
        Authorization: `Bearer ${authToken}`,
      };

      try {
        const [enqRes, svcRes, projRes, pageRes, setRes] = await Promise.all([
          fetch('/api/admin/enquiries', { headers: authHdr, cache: 'no-store' }),
          fetch('/api/admin/services', { headers: authHdr, cache: 'no-store' }),
          fetch('/api/admin/projects', { headers: authHdr, cache: 'no-store' }),
          fetch('/api/admin/pages', { headers: authHdr, cache: 'no-store' }),
          fetch('/api/admin/settings', { headers: authHdr, cache: 'no-store' }),
        ]);

        const [enqData, svcData, projData, pageData, setData] = await Promise.all([
          enqRes.json(),
          svcRes.json(),
          projRes.json(),
          pageRes.json(),
          setRes.json(),
        ]);

        if (setData.ok && setData.emailDelivery) {
          setEmailDelivery(setData.emailDelivery);
        }

        setCmsData({
          version: 1,
          adminUser: {
            email: user.email,
            name: user.name,
            pin: '',
            tokenSecret: '',
          },
          enquiries: enqData.ok ? enqData.enquiries : [],
          services: svcData.ok ? svcData.services : [],
          projects: projData.ok ? projData.projects : [],
          pages: pageData.ok ? pageData.pages : ({} as CmsPages),
          settings: setData.ok ? setData.settings : ({} as CmsGlobalSettings),
        });
      } catch (err) {
        console.warn('[AdminPage] Failed to fetch CMS data:', err);
        notify('Could not load studio data.', 'error');
      } finally {
        setLoadingData(false);
        setRefreshing(false);
      }
    },
    [token, user.email, user.name, notify]
  );

  const refreshEnquiries = useCallback(async () => {
    const authToken =
      token ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('pxc_admin_token')
        : '') ||
      '';
    if (!authToken) return;

    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: { Authorization: `Bearer ${authToken}` },
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok && Array.isArray(data.enquiries)) {
        setCmsData((prev) => (prev ? { ...prev, enquiries: data.enquiries } : prev));
      }
    } catch {
      // Keep existing list on transient background refresh error
    }
  }, [token]);

  useEffect(() => {
    async function checkSession() {
      const storedToken = localStorage.getItem('pxc_admin_token') || '';
      try {
        const res = await fetch('/api/admin/auth', {
          headers: storedToken ? { Authorization: `Bearer ${storedToken}` } : {},
          cache: 'no-store',
        });
        const data = await res.json();
        if (data.ok && data.authenticated) {
          setAuthenticated(true);
          setToken(storedToken);
          if (data.user) setUser(data.user);
          loadAllData(storedToken);
        } else {
          setAuthenticated(false);
        }
      } catch {
        setAuthenticated(false);
      }
    }
    checkSession();
  }, [loadAllData]);

  // Keep enquiries fresh when returning to the browser tab
  useEffect(() => {
    if (!authenticated) return;
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshEnquiries();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [authenticated, refreshEnquiries]);

  const handleLoginSuccess = (
    newToken: string,
    newUser: { email: string; name: string }
  ) => {
    localStorage.setItem('pxc_admin_token', newToken);
    setToken(newToken);
    setUser(newUser);
    setAuthenticated(true);
    loadAllData(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('pxc_admin_token');
    document.cookie = 'pxc_admin_token=; path=/; max-age=0;';
    setToken('');
    setAuthenticated(false);
    setCmsData(null);
  };

  const handleOpenEnquiry = (id: string) => {
    setFocusedEnquiryId(id);
    setCurrentTab('enquiries');
  };

  // Enquiries Operations
  const handleUpdateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    try {
      const res = await fetch('/api/admin/enquiries', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setCmsData((prev) =>
          prev
            ? {
                ...prev,
                enquiries: (prev.enquiries || []).map((e) =>
                  e.id === id ? { ...e, status } : e
                ),
              }
            : prev
        );
        notify(`Status updated to ${status}`);
      } else {
        notify('Failed to update status.', 'error');
      }
    } catch {
      notify('Network error updating status.', 'error');
    }
  };

  const handleUpdateEnquiryNotes = async (id: string, internalNotes: string) => {
    try {
      const res = await fetch('/api/admin/enquiries', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, internalNotes }),
      });
      if (res.ok) {
        setCmsData((prev) =>
          prev
            ? {
                ...prev,
                enquiries: (prev.enquiries || []).map((e) =>
                  e.id === id ? { ...e, internalNotes } : e
                ),
              }
            : prev
        );
        notify('Notes saved');
      } else {
        notify('Failed to save notes.', 'error');
      }
    } catch {
      notify('Network error saving notes.', 'error');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/enquiries?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCmsData((prev) =>
          prev
            ? {
                ...prev,
                enquiries: (prev.enquiries || []).filter((e) => e.id !== id),
              }
            : prev
        );
        notify('Enquiry deleted');
      } else {
        notify('Failed to delete enquiry.', 'error');
      }
    } catch {
      notify('Network error deleting enquiry.', 'error');
    }
  };

  // Services & Budgets Operations
  const handleSaveService = async (service: CmsService) => {
    try {
      const res = await fetch('/api/admin/services', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(service),
      });
      if (res.ok) {
        const data = await res.json();
        setCmsData((prev) =>
          prev
            ? {
                ...prev,
                services: (prev.services || []).map((s) =>
                  s.id === service.id ? data.service : s
                ),
              }
            : prev
        );
        notify('Service saved');
      } else {
        notify('Failed to save service.', 'error');
      }
    } catch {
      notify('Network error saving service.', 'error');
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/services?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCmsData((prev) =>
          prev
            ? {
                ...prev,
                services: (prev.services || []).filter((s) => s.id !== id),
              }
            : prev
        );
        notify('Service removed');
      }
    } catch {
      notify('Network error removing service.', 'error');
    }
  };

  const handleSaveBudgets = async (
    serviceId: string,
    budgetOptions: CmsBudgetOption[]
  ) => {
    try {
      const res = await fetch('/api/admin/budgets', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ serviceId, budgetOptions }),
      });
      if (res.ok) {
        setCmsData((prev) =>
          prev
            ? {
                ...prev,
                services: (prev.services || []).map((s) =>
                  s.id === serviceId ? { ...s, budgetOptions } : s
                ),
              }
            : prev
        );
        notify('Budget ranges updated');
      } else {
        notify('Failed to update budgets.', 'error');
      }
    } catch {
      notify('Network error updating budgets.', 'error');
    }
  };

  // Projects Operations
  const handleSaveProject = async (project: CmsProject) => {
    try {
      const exists = (cmsData?.projects || []).some((p) => p.id === project.id);
      const res = await fetch('/api/admin/projects', {
        method: exists ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(project),
      });
      if (res.ok) {
        const data = await res.json();
        setCmsData((prev) => {
          if (!prev) return prev;
          const list = prev.projects || [];
          return {
            ...prev,
            projects: exists
              ? list.map((p) => (p.id === project.id ? data.project : p))
              : [...list, data.project],
          };
        });
        notify(exists ? 'Project updated' : 'Project added');
      } else {
        notify('Failed to save project.', 'error');
      }
    } catch {
      notify('Network error saving project.', 'error');
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/projects?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCmsData((prev) =>
          prev
            ? {
                ...prev,
                projects: (prev.projects || []).filter((p) => p.id !== id),
              }
            : prev
        );
        notify('Project deleted');
      } else {
        notify('Failed to delete project.', 'error');
      }
    } catch {
      notify('Network error deleting project.', 'error');
    }
  };

  // Pages & Settings Operations
  const handleSavePages = async (pages: CmsPages) => {
    try {
      const res = await fetch('/api/admin/pages', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pages),
      });
      if (res.ok) {
        setCmsData((prev) => (prev ? { ...prev, pages } : prev));
        notify('Page changes saved');
      } else {
        notify('Failed to save page changes.', 'error');
      }
    } catch {
      notify('Network error saving pages.', 'error');
    }
  };

  const handleSaveSettings = async (settings: CmsGlobalSettings) => {
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setCmsData((prev) => (prev ? { ...prev, settings } : prev));
        notify('Settings saved');
      } else {
        notify('Failed to save settings.', 'error');
      }
    } catch {
      notify('Network error saving settings.', 'error');
    }
  };

  // Initial auth check
  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B]">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-[#F5B942]" />
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  const newEnquiriesCount = (cmsData?.enquiries || []).filter(
    (e) => e.status === 'New'
  ).length;

  return (
    <div className="flex min-h-screen bg-[#0A0A0B] text-[#EDEDEF]">
      <AdminSidebar
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'enquiries') setFocusedEnquiryId(null);
          if (tab === 'overview' || tab === 'enquiries') {
            refreshEnquiries();
          }
        }}
        newEnquiriesCount={newEnquiriesCount}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Workspace Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0A0A0B]/95 px-4 backdrop-blur-md sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[#A1A1AA] hover:bg-white/[0.06] hover:text-[#EDEDEF] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[13px]">
              <button
                type="button"
                onClick={() => setCurrentTab('overview')}
                className="cursor-pointer text-[#71717A] transition-colors hover:text-[#EDEDEF] whitespace-nowrap"
              >
                Pixel &amp; Code
              </button>
              <span className="text-[#3F3F46]" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-[#EDEDEF]">
                {TAB_TITLES[currentTab]}
              </span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={refreshing || loadingData}
              onClick={async () => {
                await loadAllData(token, { silent: true });
                notify('Dashboard refreshed');
              }}
              aria-label="Refresh dashboard data"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] font-medium text-[#A1A1AA] whitespace-nowrap transition-colors hover:bg-white/[0.05] hover:text-[#EDEDEF] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] font-medium text-[#A1A1AA] whitespace-nowrap transition-colors hover:bg-white/[0.05] hover:text-[#EDEDEF]"
            >
              <span>View site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Main Workspace Viewport */}
        <main className="min-w-0 flex-1">
          {loadingData || !cmsData ? (
            <div className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 space-y-6">
              <div className="h-7 w-44 animate-pulse rounded bg-white/[0.05]" />
              <div className="grid grid-cols-2 gap-6 border-y border-white/[0.07] py-6 md:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-3 w-20 animate-pulse rounded bg-white/[0.04]" />
                    <div className="h-8 w-12 animate-pulse rounded bg-white/[0.06]" />
                  </div>
                ))}
              </div>
              <div className="space-y-3 pt-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-11 w-full animate-pulse rounded bg-white/[0.03]" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {currentTab === 'overview' && (
                <AdminOverview
                  data={cmsData}
                  onNavigate={setCurrentTab}
                  onOpenEnquiry={handleOpenEnquiry}
                  onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
                />
              )}

              {currentTab === 'enquiries' && (
                <AdminEnquiries
                  key={focusedEnquiryId || 'all'}
                  enquiries={cmsData.enquiries || []}
                  initialSelectedId={focusedEnquiryId}
                  onUpdateStatus={handleUpdateEnquiryStatus}
                  onUpdateNotes={handleUpdateEnquiryNotes}
                  onDeleteEnquiry={handleDeleteEnquiry}
                />
              )}

              {currentTab === 'services' && (
                <AdminServices
                  services={cmsData.services || []}
                  onSaveService={handleSaveService}
                  onDeleteService={handleDeleteService}
                  onSaveBudgets={handleSaveBudgets}
                />
              )}

              {currentTab === 'projects' && (
                <AdminProjects
                  projects={cmsData.projects || []}
                  onSaveProject={handleSaveProject}
                  onDeleteProject={handleDeleteProject}
                />
              )}

              {currentTab === 'pages' && (
                <AdminPages
                  pages={cmsData.pages}
                  onSavePages={handleSavePages}
                />
              )}

              {currentTab === 'settings' && (
                <AdminSettings
                  settings={cmsData.settings}
                  emailDelivery={emailDelivery}
                  onSaveSettings={handleSaveSettings}
                />
              )}

              {currentTab === 'media' && <AdminMedia />}
            </>
          )}
        </main>
      </div>

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
