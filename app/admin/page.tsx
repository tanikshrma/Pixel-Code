'use client';

import { useEffect, useState, useCallback } from 'react';
import type { Metadata } from 'next';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminSidebar, { type AdminTab } from '@/components/admin/AdminSidebar';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminEnquiries from '@/components/admin/AdminEnquiries';
import AdminServices from '@/components/admin/AdminServices';
import AdminProjects from '@/components/admin/AdminProjects';
import AdminPages from '@/components/admin/AdminPages';
import AdminSettings from '@/components/admin/AdminSettings';
import AdminMedia from '@/components/admin/AdminMedia';
import type {
  CmsData,
  CmsEnquiry,
  CmsService,
  CmsProject,
  CmsPages,
  CmsGlobalSettings,
  CmsBudgetOption,
  EnquiryStatus,
} from '@/lib/cms';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<{ email: string; name: string }>({
    email: 'taniksharma2000@gmail.com',
    name: 'Tanik Sharma',
  });
  const [currentTab, setCurrentTab] = useState<AdminTab>('overview');
  const [cmsData, setCmsData] = useState<CmsData | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const loadAllData = useCallback(async (activeToken?: string) => {
    setLoadingData(true);
    const authToken =
      activeToken ||
      token ||
      (typeof window !== 'undefined' ? localStorage.getItem('pxc_admin_token') : '') ||
      '';
    const authHdr = {
      Authorization: `Bearer ${authToken}`,
    };

    try {
      const [enqRes, svcRes, projRes, pageRes, setRes] = await Promise.all([
        fetch('/api/admin/enquiries', { headers: authHdr }),
        fetch('/api/admin/services', { headers: authHdr }),
        fetch('/api/admin/projects', { headers: authHdr }),
        fetch('/api/admin/pages', { headers: authHdr }),
        fetch('/api/admin/settings', { headers: authHdr }),
      ]);

      const [enqData, svcData, projData, pageData, setData] = await Promise.all([
        enqRes.json(),
        svcRes.json(),
        projRes.json(),
        pageRes.json(),
        setRes.json(),
      ]);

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
    } finally {
      setLoadingData(false);
    }
  }, [token, user.email, user.name]);

  // Check existing session
  useEffect(() => {
    async function checkSession() {
      const storedToken = localStorage.getItem('pxc_admin_token') || '';
      try {
        const res = await fetch('/api/admin/auth', {
          headers: storedToken ? { Authorization: `Bearer ${storedToken}` } : {},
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


  const handleLoginSuccess = (newToken: string, newUser: { email: string; name: string }) => {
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
        setCmsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            enquiries: (prev.enquiries || []).map((e) =>
              e.id === id ? { ...e, status } : e
            ),
          };
        });
      }
    } catch (err) {
      console.error('[Admin] Error updating enquiry status:', err);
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
        setCmsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            enquiries: (prev.enquiries || []).map((e) =>
              e.id === id ? { ...e, internalNotes } : e
            ),
          };
        });
      }
    } catch (err) {
      console.error('[Admin] Error updating notes:', err);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this inquiry?')) return;
    try {
      const res = await fetch(`/api/admin/enquiries?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCmsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            enquiries: (prev.enquiries || []).filter((e) => e.id !== id),
          };
        });
      }
    } catch (err) {
      console.error('[Admin] Error deleting enquiry:', err);
    }
  };

  // Services Operations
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
        setCmsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            services: (prev.services || []).map((s) =>
              s.id === service.id ? data.service : s
            ),
          };
        });
      }
    } catch (err) {
      console.error('[Admin] Error saving service:', err);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      const res = await fetch(`/api/admin/services?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCmsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            services: (prev.services || []).filter((s) => s.id !== id),
          };
        });
      }
    } catch (err) {
      console.error('[Admin] Error deleting service:', err);
    }
  };

  const handleSaveBudgets = async (serviceId: string, budgetOptions: CmsBudgetOption[]) => {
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
        setCmsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            services: (prev.services || []).map((s) =>
              s.id === serviceId ? { ...s, budgetOptions } : s
            ),
          };
        });
      }
    } catch (err) {
      console.error('[Admin] Error saving budgets:', err);
    }
  };

  // Projects Operations
  const handleSaveProject = async (project: CmsProject) => {
    try {
      const exists = (cmsData?.projects || []).some((p) => p.id === project.id);
      const method = exists ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/projects', {
        method,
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
          const currentList = prev.projects || [];
          if (exists) {
            return {
              ...prev,
              projects: currentList.map((p) =>
                p.id === project.id ? data.project : p
              ),
            };
          } else {
            return {
              ...prev,
              projects: [...currentList, data.project],
            };
          }
        });
      }
    } catch (err) {
      console.error('[Admin] Error saving project:', err);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`/api/admin/projects?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setCmsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            projects: (prev.projects || []).filter((p) => p.id !== id),
          };
        });
      }
    } catch (err) {
      console.error('[Admin] Error deleting project:', err);
    }
  };

  // Pages Operations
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
      }
    } catch (err) {
      console.error('[Admin] Error saving pages:', err);
    }
  };

  // Settings Operations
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
      }
    } catch (err) {
      console.error('[Admin] Error saving settings:', err);
    }
  };

  // 1. Initial Loading State
  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] text-[#A1A1A1] font-mono text-[13px]">
        Verifying admin authorization...
      </div>
    );
  }

  // 2. Unauthenticated State -> Show Login
  if (!authenticated) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  // 3. Authenticated State -> Show Full CMS Dashboard
  const newEnquiriesCount = (cmsData?.enquiries || []).filter(
    (e) => e.status === 'New'
  ).length;

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <AdminSidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        newEnquiriesCount={newEnquiriesCount}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-10 overflow-y-auto">
        {loadingData || !cmsData ? (
          <div className="flex h-64 items-center justify-center font-mono text-[13px] text-[#7A7A7A]">
            Loading studio data...
          </div>
        ) : (
          <>
            {currentTab === 'overview' && (
              <AdminOverview
                data={cmsData}
                onNavigate={setCurrentTab}
                onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
              />
            )}

            {currentTab === 'enquiries' && (
              <AdminEnquiries
                enquiries={cmsData.enquiries || []}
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
                onSaveSettings={handleSaveSettings}
              />
            )}

            {currentTab === 'media' && <AdminMedia />}
          </>
        )}
      </main>
    </div>
  );
}
