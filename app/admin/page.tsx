'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Cloud, ExternalLink, Menu, RefreshCw } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  ADMIN_AUTHORIZED_EMAIL,
  auth,
  googleProvider,
  isFirebaseClientConfigured,
} from '@/lib/firebase-client';
import {
  deleteEnquiryInFirestore,
  listEnquiriesFromFirestore,
  updateEnquiryInFirestore,
} from '@/lib/firestore-enquiries';
import { getSettingsFromFirestore } from '@/lib/firestore-settings';
import { normalizeGlobalSettings } from '@/lib/settings-schema';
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
  CmsEnquiry,
  CmsService,
  CmsProject,
  CmsPages,
  CmsGlobalSettings,
  CmsBudgetOption,
  EnquiryStatus,
} from '@/lib/cms';

function mergeEnquiries(primary: CmsEnquiry[], secondary: CmsEnquiry[]): CmsEnquiry[] {
  const map = new Map<string, CmsEnquiry>();
  for (const item of secondary) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of primary) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

const TAB_TITLES: Record<AdminTab, string> = {
  overview: 'Overview',
  enquiries: 'Enquiries',
  projects: 'Our Work',
  services: 'Services & Budgets',
  pages: 'Pages',
  media: 'Media Library',
  settings: 'Settings & SEO',
};

const ADMIN_HEADERS = {
  'X-Requested-With': 'XMLHttpRequest',
};

const ADMIN_JSON_HEADERS = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
};

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [user, setUser] = useState<{ email: string; name: string }>({
    email: '',
    name: '',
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
  const [cloudConnected, setCloudConnected] = useState(false);
  const [connectingCloud, setConnectingCloud] = useState(false);
  const cloudConnectedRef = useRef(false);
  const [settingsVersion, setSettingsVersion] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, tone });
    toastTimer.current = setTimeout(
      () => setToast(null),
      tone === 'error' ? 6000 : 3000
    );
  }, []);

  const getFirebaseIdToken = useCallback(async (): Promise<string | null> => {
    if (!cloudConnectedRef.current || !auth?.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const loadAllData = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = Boolean(options?.silent);
      if (silent) {
        setRefreshing(true);
      } else {
        setLoadingData(true);
      }

      try {
        const firebaseIdToken = await getFirebaseIdToken();
        const reqOpts: RequestInit = {
          credentials: 'same-origin',
          headers: ADMIN_HEADERS,
          cache: 'no-store',
        };
        const settingsHeaders: Record<string, string> = firebaseIdToken
          ? { ...ADMIN_HEADERS, 'X-Firebase-Id-Token': firebaseIdToken }
          : ADMIN_HEADERS;

        const [enqRes, svcRes, projRes, pageRes, setRes] = await Promise.all([
          fetch('/api/admin/enquiries', reqOpts),
          fetch('/api/admin/services', reqOpts),
          fetch('/api/admin/projects', {
            credentials: 'same-origin',
            headers: settingsHeaders,
            cache: 'no-store',
          }),
          fetch('/api/admin/pages', reqOpts),
          fetch('/api/admin/settings', {
            credentials: 'same-origin',
            headers: settingsHeaders,
            cache: 'no-store',
          }),
        ]);

        if (
          enqRes.status === 401 ||
          svcRes.status === 401 ||
          projRes.status === 401 ||
          pageRes.status === 401 ||
          setRes.status === 401
        ) {
          setAuthenticated(false);
          setCmsData(null);
          return;
        }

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

        let resolvedSettings = normalizeGlobalSettings(
          setData.ok ? setData.settings : undefined
        );

        let firestoreEnquiries: CmsEnquiry[] = [];
        if (cloudConnectedRef.current) {
          try {
            firestoreEnquiries = await listEnquiriesFromFirestore();
          } catch (fsErr) {
            console.warn('[AdminPage] Firestore enquiries fetch failed:', fsErr);
          }

          if (setData.source !== 'firestore') {
            try {
              const fsSettings = await getSettingsFromFirestore(resolvedSettings);
              if (fsSettings) {
                resolvedSettings = fsSettings;
              }
            } catch (fsSettingsErr) {
              console.warn('[AdminPage] Firestore settings fetch failed:', fsSettingsErr);
            }
          }
        }
        const localEnquiries: CmsEnquiry[] = enqData.ok && Array.isArray(enqData.enquiries) ? enqData.enquiries : [];

        setCmsData({
          version: 1,
          enquiries: mergeEnquiries(firestoreEnquiries, localEnquiries),
          services: svcData.ok ? svcData.services : [],
          projects: projData.ok ? projData.projects : [],
          pages: pageData.ok ? pageData.pages : ({} as CmsPages),
          settings: resolvedSettings,
        });
        setSettingsVersion((v) => v + 1);
      } catch (err) {
        console.warn('[AdminPage] Failed to fetch CMS data:', err);
        notify('Could not load studio data.', 'error');
      } finally {
        setLoadingData(false);
        setRefreshing(false);
      }
    },
    [getFirebaseIdToken, notify]
  );

  const refreshEnquiries = useCallback(async () => {
    try {
      let localEnquiries: CmsEnquiry[] = [];
      const res = await fetch('/api/admin/enquiries', {
        credentials: 'same-origin',
        headers: ADMIN_HEADERS,
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setCmsData(null);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data.ok && Array.isArray(data.enquiries)) {
          localEnquiries = data.enquiries;
        }
      }

      let firestoreEnquiries: CmsEnquiry[] = [];
      if (cloudConnectedRef.current) {
        try {
          firestoreEnquiries = await listEnquiriesFromFirestore();
        } catch (fsErr) {
          console.warn('[AdminPage] Firestore enquiries refresh failed:', fsErr);
        }
      }

      const merged = mergeEnquiries(firestoreEnquiries, localEnquiries);
      setCmsData((prev) => (prev ? { ...prev, enquiries: merged } : prev));
    } catch {
      // Keep existing list on transient background refresh error
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    if (!cloudConnectedRef.current) return;
    try {
      const firebaseIdToken = await getFirebaseIdToken();
      let nextSettings: CmsGlobalSettings | null = null;

      if (firebaseIdToken) {
        const res = await fetch('/api/admin/settings', {
          credentials: 'same-origin',
          headers: {
            ...ADMIN_HEADERS,
            'X-Firebase-Id-Token': firebaseIdToken,
          },
          cache: 'no-store',
        });
        if (res.status === 401) {
          setAuthenticated(false);
          setCmsData(null);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (data.ok && data.settings) {
            nextSettings = normalizeGlobalSettings(data.settings);
          }
        }
      }

      if (!nextSettings) {
        nextSettings = await getSettingsFromFirestore();
      }

      if (nextSettings) {
        setCmsData((prev) =>
          prev ? { ...prev, settings: nextSettings } : prev
        );
        setSettingsVersion((v) => v + 1);
      }
    } catch (err) {
      console.warn('[AdminPage] Firestore settings sync refresh failed:', err);
    }
  }, [getFirebaseIdToken]);

  const refreshProjects = useCallback(async () => {
    if (!cloudConnectedRef.current) return;
    try {
      const firebaseIdToken = await getFirebaseIdToken();
      if (!firebaseIdToken) return;

      const res = await fetch('/api/admin/projects', {
        credentials: 'same-origin',
        headers: {
          ...ADMIN_HEADERS,
          'X-Firebase-Id-Token': firebaseIdToken,
        },
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setCmsData(null);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data.ok && Array.isArray(data.projects)) {
          setCmsData((prev) =>
            prev ? { ...prev, projects: data.projects } : prev
          );
        }
      }
    } catch (err) {
      console.warn('[AdminPage] Firestore projects sync refresh failed:', err);
    }
  }, [getFirebaseIdToken]);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      const isAuthorized = Boolean(
        fbUser &&
          fbUser.emailVerified &&
          fbUser.email?.toLowerCase() === ADMIN_AUTHORIZED_EMAIL.toLowerCase()
      );
      cloudConnectedRef.current = isAuthorized;
      setCloudConnected(isAuthorized);
      if (isAuthorized) {
        void refreshEnquiries();
        void refreshSettings();
        void refreshProjects();
      }
    });
    return () => unsubscribe();
  }, [refreshEnquiries, refreshSettings, refreshProjects]);

  const handleConnectCloudSync = async () => {
    if (!auth || !isFirebaseClientConfigured) {
      notify(
        'Firebase Web API key is missing. Set NEXT_PUBLIC_FIREBASE_API_KEY or update firebase-applet-config.json.',
        'error'
      );
      return;
    }
    setConnectingCloud(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      if (
        !fbUser.emailVerified ||
        fbUser.email?.toLowerCase() !== ADMIN_AUTHORIZED_EMAIL.toLowerCase()
      ) {
        await signOut(auth);
        notify(`Please sign in with ${ADMIN_AUTHORIZED_EMAIL} to connect Google Cloud Sync.`, 'error');
        return;
      }
      cloudConnectedRef.current = true;
      setCloudConnected(true);
      await Promise.all([refreshEnquiries(), refreshSettings(), refreshProjects()]);
      notify('Google Cloud Sync connected');
    } catch {
      notify('Google sign-in was cancelled or failed.', 'error');
    } finally {
      setConnectingCloud(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function checkSession() {
      try {
        const res = await fetch('/api/admin/auth', {
          credentials: 'same-origin',
          headers: ADMIN_HEADERS,
          cache: 'no-store',
        });
        const data = await res.json();
        if (ignore) return;
        if (data.ok && data.authenticated) {
          setAuthenticated(true);
          if (data.user) setUser(data.user);
          loadAllData();
        } else {
          setAuthenticated(false);
        }
      } catch {
        if (!ignore) setAuthenticated(false);
      }
    }
    checkSession();
    return () => {
      ignore = true;
    };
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

  const handleLoginSuccess = (newUser: { email: string; name: string }) => {
    setUser(newUser);
    setAuthenticated(true);
    loadAllData();
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: ADMIN_HEADERS,
      });
    } catch {
      // Clear local state regardless of transient network failure
    }
    if (auth) {
      try {
        await signOut(auth);
      } catch {
        // Ignore Firebase sign-out error during logout
      }
    }
    cloudConnectedRef.current = false;
    setCloudConnected(false);
    setUser({ email: '', name: '' });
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
      let updated = false;
      if (cloudConnectedRef.current) {
        await updateEnquiryInFirestore(id, { status });
        updated = true;
      }
      const res = await fetch('/api/admin/enquiries', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: ADMIN_JSON_HEADERS,
        body: JSON.stringify({ id, status }),
      }).catch(() => null);
      if (updated || res?.ok) {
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
      notify('Failed to update status.', 'error');
    }
  };

  const handleUpdateEnquiryNotes = async (id: string, internalNotes: string) => {
    try {
      let updated = false;
      if (cloudConnectedRef.current) {
        await updateEnquiryInFirestore(id, { internalNotes });
        updated = true;
      }
      const res = await fetch('/api/admin/enquiries', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: ADMIN_JSON_HEADERS,
        body: JSON.stringify({ id, internalNotes }),
      }).catch(() => null);
      if (updated || res?.ok) {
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
      notify('Failed to save notes.', 'error');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      let deleted = false;
      if (cloudConnectedRef.current) {
        await deleteEnquiryInFirestore(id);
        deleted = true;
      }
      const res = await fetch(`/api/admin/enquiries?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: ADMIN_HEADERS,
      }).catch(() => null);
      if (deleted || res?.ok) {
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
      notify('Failed to delete enquiry.', 'error');
    }
  };

  // Services & Budgets Operations
  const handleSaveService = async (service: CmsService) => {
    try {
      const res = await fetch('/api/admin/services', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: ADMIN_JSON_HEADERS,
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
      const res = await fetch(`/api/admin/services?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: ADMIN_HEADERS,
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
        credentials: 'same-origin',
        headers: ADMIN_JSON_HEADERS,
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
  const handleSaveProject = async (
    project: CmsProject
  ): Promise<{ ok: boolean; project?: CmsProject; error?: string }> => {
    try {
      const exists = (cmsData?.projects || []).some((p) => p.id === project.id);
      const firebaseIdToken = await getFirebaseIdToken();
      const headers: Record<string, string> = firebaseIdToken
        ? { ...ADMIN_JSON_HEADERS, 'X-Firebase-Id-Token': firebaseIdToken }
        : ADMIN_JSON_HEADERS;

      const res = await fetch('/api/admin/projects', {
        method: exists ? 'PUT' : 'POST',
        credentials: 'same-origin',
        headers,
        body: JSON.stringify(project),
      });

      if (res.status === 401) {
        setAuthenticated(false);
        setCmsData(null);
        const msg = 'Your admin session expired. Please sign in again.';
        notify(msg, 'error');
        return { ok: false, error: msg };
      }

      let data: { ok?: boolean; project?: CmsProject; error?: string; message?: string } = {};
      try {
        data = (await res.json()) as typeof data;
      } catch {
        // Non-JSON response
      }

      if (res.ok && data.ok && data.project) {
        const savedProject = data.project;
        setCmsData((prev) => {
          if (!prev) return prev;
          const list = prev.projects || [];
          return {
            ...prev,
            projects: exists
              ? list.map((p) => (p.id === project.id ? savedProject : p))
              : [...list, savedProject],
          };
        });
        notify(data.message || (exists ? 'Project updated' : 'Project added'));
        return { ok: true, project: savedProject };
      }

      const errorMsg = data.error || `Failed to save project (HTTP ${res.status}).`;
      notify(errorMsg, 'error');
      return { ok: false, error: errorMsg };
    } catch (err) {
      const errorMsg =
        err instanceof Error && err.message
          ? `Network error saving project: ${err.message}`
          : 'Network error saving project.';
      notify(errorMsg, 'error');
      return { ok: false, error: errorMsg };
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const firebaseIdToken = await getFirebaseIdToken();
      const headers: Record<string, string> = firebaseIdToken
        ? { ...ADMIN_HEADERS, 'X-Firebase-Id-Token': firebaseIdToken }
        : ADMIN_HEADERS;

      const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers,
      });

      let data: { ok?: boolean; error?: string } = {};
      try {
        data = (await res.json()) as typeof data;
      } catch {
        // ignore
      }

      if (res.ok && data.ok) {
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
        notify(data.error || 'Failed to delete project.', 'error');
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
        credentials: 'same-origin',
        headers: ADMIN_JSON_HEADERS,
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

  const handleSaveSettings = async (
    settings: CmsGlobalSettings
  ): Promise<{ ok: boolean; error?: string; message?: string }> => {
    try {
      const firebaseIdToken = await getFirebaseIdToken();
      const headers: Record<string, string> = firebaseIdToken
        ? { ...ADMIN_JSON_HEADERS, 'X-Firebase-Id-Token': firebaseIdToken }
        : ADMIN_JSON_HEADERS;

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        credentials: 'same-origin',
        headers,
        body: JSON.stringify(settings),
      });

      if (res.status === 401) {
        setAuthenticated(false);
        setCmsData(null);
        const msg = 'Your admin session expired. Please sign in again.';
        notify(msg, 'error');
        return { ok: false, error: msg };
      }

      let data: {
        ok?: boolean;
        settings?: CmsGlobalSettings;
        error?: string;
        message?: string;
      } = {};
      try {
        data = (await res.json()) as typeof data;
      } catch {
        // Non-JSON response body
      }

      if (res.ok && data.ok) {
        const savedSettings = normalizeGlobalSettings(
          data.settings || settings,
          cmsData?.settings
        );
        const successMsg = data.message || 'Settings saved';
        setCmsData((prev) =>
          prev ? { ...prev, settings: savedSettings } : prev
        );
        setSettingsVersion((v) => v + 1);
        notify(successMsg, 'success');
        return { ok: true, message: successMsg };
      }

      const errorMsg =
        data.error || `Failed to save settings (HTTP ${res.status}).`;
      notify(errorMsg, 'error');
      return { ok: false, error: errorMsg };
    } catch (err) {
      const errorMsg =
        err instanceof Error && err.message
          ? `Network error saving settings: ${err.message}`
          : 'Network error saving settings. Please check your connection.';
      notify(errorMsg, 'error');
      return { ok: false, error: errorMsg };
    }
  };

  // Initial auth check
  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0C0C0E]">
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
    <div className="flex min-h-screen bg-[#0C0C0E] text-[#F4F4F6]">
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
        <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0C0C0E]/90 px-4 backdrop-blur-md sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[#9A9AA6] hover:bg-white/[0.06] hover:text-[#F4F4F6] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[13px]">
              <button
                type="button"
                onClick={() => setCurrentTab('overview')}
                className="cursor-pointer text-[#7A7A85] transition-colors hover:text-[#F4F4F6] whitespace-nowrap"
              >
                Pixel &amp; Code
              </button>
              <span className="text-[#454550]" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-[#F4F4F6]">
                {TAB_TITLES[currentTab]}
              </span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={refreshing || loadingData}
              onClick={async () => {
                await loadAllData({ silent: true });
                notify('Dashboard refreshed');
              }}
              aria-label="Refresh dashboard data"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border border-white/[0.09] bg-[#15151A] px-3 text-[12.5px] font-medium text-[#C8C8D2] whitespace-nowrap transition-colors hover:border-white/[0.18] hover:text-[#F4F4F6] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-white/[0.09] bg-[#15151A] px-3 text-[12.5px] font-medium text-[#C8C8D2] whitespace-nowrap transition-colors hover:border-white/[0.18] hover:text-[#F4F4F6]"
            >
              <span>View site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Main Workspace Viewport */}
        <main className="min-w-0 flex-1">
          {loadingData || !cmsData ? (
            <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8 space-y-6">
              <div className="flex items-end justify-between">
                <div className="space-y-2">
                  <div className="h-7 w-40 animate-pulse rounded-[6px] bg-white/[0.06]" />
                  <div className="h-4 w-64 animate-pulse rounded-[6px] bg-white/[0.04]" />
                </div>
                <div className="h-9 w-28 animate-pulse rounded-[8px] bg-white/[0.05]" />
              </div>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[116px] animate-pulse rounded-[12px] border border-white/[0.07] bg-[#131317]"
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="h-[320px] animate-pulse rounded-[12px] border border-white/[0.07] bg-[#131317] lg:col-span-8" />
                <div className="h-[320px] animate-pulse rounded-[12px] border border-white/[0.07] bg-[#131317] lg:col-span-4" />
              </div>
            </div>
          ) : (
            <>
              {!cloudConnected &&
                (currentTab === 'overview' ||
                  currentTab === 'enquiries' ||
                  currentTab === 'projects' ||
                  currentTab === 'settings') && (
                <div className="mx-auto max-w-[1280px] px-5 pt-6 sm:px-8">
                  <div className="flex flex-col justify-between gap-3 rounded-[10px] border border-[#F5B942]/25 bg-[#131317] px-4 py-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2.5 text-[13px] text-[#C8C8D2]">
                      <Cloud className="h-4 w-4 shrink-0 text-[#F5B942]" aria-hidden="true" />
                      <span>
                        {isFirebaseClientConfigured
                          ? `Connect Google Cloud Sync (${ADMIN_AUTHORIZED_EMAIL}) to load and save live website enquiries and Settings & SEO in Firestore.`
                          : `Firebase Web API key required: add NEXT_PUBLIC_FIREBASE_API_KEY (from Firebase Project pixelncode-a6a48) to connect Google Cloud Sync (${ADMIN_AUTHORIZED_EMAIL}).`}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={connectingCloud || !isFirebaseClientConfigured}
                      onClick={handleConnectCloudSync}
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] bg-[#F5B942] px-3.5 text-[12.5px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {connectingCloud ? 'Connecting...' : 'Connect Google'}
                    </button>
                  </div>
                </div>
              )}

              {currentTab === 'overview' && (
                <AdminOverview
                  data={cmsData}
                  adminName={user.name}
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
                  getFirebaseIdToken={getFirebaseIdToken}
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
                  key={settingsVersion}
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
