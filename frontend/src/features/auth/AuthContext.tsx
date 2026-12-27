import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { ensureCsrfToken } from '@/services/api';
import { authApi } from '@/services/portfolioApi';
import type { AdminUser } from '@/types';

interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const current = await authApi.me();
      setUser(current);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (username: string, password: string) => {
    await ensureCsrfToken(true);
    const result = await authApi.login(username, password);
    setUser(result.user);
    // Refresh CSRF cookie after session rotation on login
    await ensureCsrfToken(true);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await ensureCsrfToken();
      await authApi.logout();
    } finally {
      setUser(null);
      await ensureCsrfToken(true).catch(() => undefined);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
