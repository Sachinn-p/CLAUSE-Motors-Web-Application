import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AdminUser, BusinessSettings, RickshawModel } from '../../shared/types.js';
import { api } from '../lib/api.js';

interface StoreContextValue {
  settings: BusinessSettings | null;
  models: RickshawModel[];
  loading: boolean;
  error: string | null;
  refreshPublic: () => Promise<void>;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  adminUser: AdminUser | null;
  adminChecked: boolean;
  setAdminUser: (user: AdminUser | null) => void;
  refreshAdminSession: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const COMPARE_KEY = 'clause_compare_ids';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [models, setModels] = useState<RickshawModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [adminChecked, setAdminChecked] = useState(false);

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(COMPARE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string').slice(0, 3) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
    } catch {
      // ignore storage errors
    }
  }, [compareIds]);

  const refreshPublic = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getBootstrap();
      setSettings(data.settings);
      setModels(data.models);
      setCompareIds((prev) => prev.filter((id) => data.models.some((m) => m.id === id)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAdminSession = useCallback(async () => {
    try {
      const { user } = await api.getMe();
      setAdminUser(user);
    } catch {
      setAdminUser(null);
    } finally {
      setAdminChecked(true);
    }
  }, []);

  useEffect(() => {
    void refreshPublic();
    void refreshAdminSession();
  }, [refreshPublic, refreshAdminSession]);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  return (
    <StoreContext.Provider
      value={{
        settings,
        models,
        loading,
        error,
        refreshPublic,
        compareIds,
        toggleCompare,
        clearCompare,
        adminUser,
        adminChecked,
        setAdminUser,
        refreshAdminSession,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
