/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { AdminDrawer, type AdminTab } from './components/AdminDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InfoSection } from './components/InfoSection';
import { KaiserschmarrnSection } from './components/KaiserschmarrnSection';
import { PrintsSection } from './components/PrintsSection';
import { auth, googleProvider } from './lib/firebase';
import {
  DEFAULT_SITE_SETTINGS,
  STARTER_PRINT_PRODUCTS,
  type AdminRecord,
  type PrintProduct,
  type SiteSettings,
  type ValidatedPrintPayload,
  clampStockCount,
  mergeSiteSettings,
} from './utils/bazaar';

async function apiRequest<T>(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    user?: FirebaseUser | null;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.user) {
    const idToken = await options.user.getIdToken();
    headers.Authorization = `Bearer ${idToken}`;
  }

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    let message = 'Anfrage fehlgeschlagen.';
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) {
        message = data.error;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function BazaarApp() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [storedPrints, setStoredPrints] = useState<PrintProduct[]>([]);
  const [printsLoading, setPrintsLoading] = useState(true);

  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);

  const [adminDrawerOpen, setAdminDrawerOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('prints');
  const [editingProduct, setEditingProduct] = useState<PrintProduct | null>(null);

  const refreshPublicData = useCallback(async () => {
    try {
      const [settingsRes, printsRes] = await Promise.all([
        apiRequest<{ settings?: Record<string, unknown> }>('/api/site-settings'),
        apiRequest<{ prints?: PrintProduct[] }>('/api/prints'),
      ]);

      if (settingsRes.settings) {
        setSiteSettings(mergeSiteSettings(settingsRes.settings));
      } else {
        setSiteSettings(DEFAULT_SITE_SETTINGS);
      }

      if (Array.isArray(printsRes.prints)) {
        setStoredPrints(printsRes.prints);
      }
    } catch (error) {
      console.error('Failed to load bazaar data:', error);
    } finally {
      setPrintsLoading(false);
    }
  }, []);

  // Load initial public site settings and 3D prints
  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Sync user and check admin privileges via backend API
  useEffect(() => {
    let active = true;
    async function verifyAdmin() {
      if (!authReady) return;
      if (!user) {
        if (active) {
          setIsAdmin(false);
          setAdminCheckLoading(false);
        }
        return;
      }

      setAdminCheckLoading(true);
      try {
        const profile = await apiRequest<{ isAdmin: boolean }>('/api/me', { user });
        if (active) {
          setIsAdmin(Boolean(profile.isAdmin));
        }
      } catch (error) {
        console.error('Failed to verify admin status:', error);
        if (active) {
          setIsAdmin(false);
        }
      } finally {
        if (active) {
          setAdminCheckLoading(false);
        }
      }
    }

    void verifyAdmin();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Load admin list only when an Admin opens the Admin drawer
  useEffect(() => {
    if (!adminDrawerOpen || !isAdmin || !user) return;
    let active = true;

    async function loadAdmins() {
      setAdminsLoading(true);
      try {
        const res = await apiRequest<{ admins: AdminRecord[] }>('/api/admins', { user });
        if (active) {
          setAdmins(Array.isArray(res.admins) ? res.admins : []);
        }
      } catch (error) {
        console.error('Failed to load admins:', error);
      } finally {
        if (active) {
          setAdminsLoading(false);
        }
      }
    }

    void loadAdmins();
    return () => {
      active = false;
    };
  }, [adminDrawerOpen, isAdmin, user]);

  function openAdminDrawer(tab: AdminTab = 'prints') {
    if (tab !== 'prints') {
      setEditingProduct(null);
    }
    setAdminInitialTab(tab);
    setAdminDrawerOpen(true);
  }

  async function handleSignIn() {
    await signInWithPopup(auth, googleProvider);
  }

  async function handleSignOut() {
    await signOut(auth);
    setEditingProduct(null);
    setAdmins([]);
    setIsAdmin(false);
  }

  async function handleSavePrint(
    payload: ValidatedPrintPayload,
    editingId?: string
  ) {
    if (!user) return;
    if (editingId) {
      const res = await apiRequest<{ print: PrintProduct }>(
        `/api/prints/${encodeURIComponent(editingId)}`,
        {
          method: 'PATCH',
          body: payload,
          user,
        }
      );
      setStoredPrints((prev) =>
        prev.map((item) => (item.id === editingId ? res.print : item))
      );
    } else {
      const res = await apiRequest<{ print: PrintProduct }>('/api/prints', {
        method: 'POST',
        body: payload,
        user,
      });
      setStoredPrints((prev) => [...prev, res.print]);
    }
  }

  async function handleAdjustPrintStock(product: PrintProduct, delta: number) {
    if (!user || product.isStarterPreview) return;
    const nextStock = clampStockCount(product.stockCount + delta);
    if (nextStock === product.stockCount) return;

    const res = await apiRequest<{ print: PrintProduct }>(
      `/api/prints/${encodeURIComponent(product.id)}/stock`,
      {
        method: 'PATCH',
        body: { stockCount: nextStock },
        user,
      }
    );
    setStoredPrints((prev) =>
      prev.map((item) => (item.id === product.id ? res.print : item))
    );
  }

  async function handleDeletePrint(product: PrintProduct) {
    if (!user) return;
    await apiRequest<void>(`/api/prints/${encodeURIComponent(product.id)}`, {
      method: 'DELETE',
      user,
    });
    setStoredPrints((prev) => prev.filter((item) => item.id !== product.id));
    if (editingProduct?.id === product.id) {
      setEditingProduct(null);
    }
  }

  async function handleImportStarters() {
    if (!user || storedPrints.length > 0) return;
    const res = await apiRequest<{ prints: PrintProduct[] }>(
      '/api/prints/import-starters',
      {
        method: 'POST',
        user,
      }
    );
    if (Array.isArray(res.prints)) {
      setStoredPrints(res.prints);
    }
  }

  async function handleSaveSiteSettings(payload: SiteSettings & { isPublic: true }) {
    if (!user) return;
    const res = await apiRequest<{ settings: Record<string, unknown> }>(
      '/api/site-settings',
      {
        method: 'PUT',
        body: payload,
        user,
      }
    );
    if (res.settings) {
      setSiteSettings(mergeSiteSettings(res.settings));
    }
  }

  async function handleResetSiteSettings() {
    if (!user) return;
    const res = await apiRequest<{ settings: Record<string, unknown> }>(
      '/api/site-settings',
      {
        method: 'DELETE',
        user,
      }
    );
    if (res.settings) {
      setSiteSettings(mergeSiteSettings(res.settings));
    } else {
      setSiteSettings(DEFAULT_SITE_SETTINGS);
    }
  }

  async function handleAddAdmin(_id: string, email: string, displayName: string) {
    if (!user) return;
    const res = await apiRequest<{ admin: AdminRecord }>('/api/admins', {
      method: 'POST',
      body: { email, displayName },
      user,
    });
    setAdmins((prev) => {
      const without = prev.filter((entry) => entry.id !== res.admin.id);
      return [...without, res.admin];
    });
  }

  async function handleRemoveAdmin(adminId: string) {
    if (!user) return;
    await apiRequest<void>(`/api/admins/${encodeURIComponent(adminId)}`, {
      method: 'DELETE',
      user,
    });
    setAdmins((prev) => prev.filter((entry) => entry.id !== adminId));
  }

  const hasCustomPrints = storedPrints.length > 0;
  const displayedPrints = hasCustomPrints ? storedPrints : STARTER_PRINT_PRODUCTS;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#131B1A]">
      <Header
        isAdmin={isAdmin}
        isSignedIn={Boolean(user)}
        onOpenAdmin={() => openAdminDrawer('prints')}
      />

      <main className="flex-1">
        <HeroSection
          settings={siteSettings}
          isAdmin={isAdmin}
          onEditSite={() => openAdminDrawer('site')}
        />
        <KaiserschmarrnSection
          settings={siteSettings}
          isAdmin={isAdmin}
          onEditSite={() => openAdminDrawer('site')}
        />
        <PrintsSection
          settings={siteSettings}
          products={displayedPrints}
          loading={printsLoading}
          usingStarterPreview={!printsLoading && !hasCustomPrints}
          isAdmin={isAdmin}
          onCreateNew={() => {
            setEditingProduct(null);
            openAdminDrawer('prints');
          }}
          onEditProduct={(product) => {
            setEditingProduct(product);
            setAdminInitialTab('prints');
            setAdminDrawerOpen(true);
          }}
          onAdjustStock={handleAdjustPrintStock}
          onDeleteProduct={handleDeletePrint}
          onOpenAdminLogin={() => openAdminDrawer('prints')}
        />
        <InfoSection
          settings={siteSettings}
          isAdmin={isAdmin}
          onEditSite={() => openAdminDrawer('site')}
        />
      </main>

      <Footer
        settings={siteSettings}
        onOpenAdmin={() => openAdminDrawer('prints')}
      />

      <AdminDrawer
        open={adminDrawerOpen}
        initialTab={adminInitialTab}
        authReady={authReady}
        user={user}
        isAdmin={isAdmin}
        adminCheckLoading={adminCheckLoading}
        siteSettings={siteSettings}
        editingProduct={editingProduct}
        hasCustomPrints={hasCustomPrints}
        admins={admins}
        adminsLoading={adminsLoading}
        onClose={() => setAdminDrawerOpen(false)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSavePrint={handleSavePrint}
        onImportStarters={handleImportStarters}
        onSaveSiteSettings={handleSaveSiteSettings}
        onResetSiteSettings={handleResetSiteSettings}
        onAddAdmin={handleAddAdmin}
        onRemoveAdmin={handleRemoveAdmin}
        onCancelEdit={() => setEditingProduct(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BazaarApp />
    </ErrorBoundary>
  );
}
