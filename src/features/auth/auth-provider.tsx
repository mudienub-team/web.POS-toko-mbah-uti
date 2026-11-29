import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AuthContext, type AuthContextValue } from "./auth-context";
import {
  AUTH_STORAGE_KEY,
  AUTH_UNAUTHORIZED_EVENT,
  clearStoredAuth,
  getStoredAuth,
  setAuthNotice,
  setStoredAuth,
} from "./auth-storage";
import { resolveExpiresAt } from "./expires-in";
import type { LoginData, StoredAuth } from "./types";

// setTimeout memakai int 32-bit; lebih dari ini akan langsung terpicu.
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [auth, setAuth] = useState<StoredAuth | null>(() => getStoredAuth());

  const login = useCallback((data: LoginData) => {
    const next: StoredAuth = {
      token: data.token,
      tokenType: data.tokenType,
      expiresAt: resolveExpiresAt(data.expiresIn, data.token),
      user: data.user,
    };
    setStoredAuth(next);
    setAuth(next);
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setAuth(null);
    queryClient.clear();
  }, [queryClient]);

  // 401 dari backend + sinkronisasi antar tab.
  useEffect(() => {
    const onUnauthorized = () => setAuth(null);
    const onStorage = (event: StorageEvent) => {
      if (event.key === AUTH_STORAGE_KEY || event.key === null) {
        setAuth(getStoredAuth());
      }
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Logout otomatis saat token kedaluwarsa.
  const expiresAt = auth?.expiresAt ?? null;
  useEffect(() => {
    if (expiresAt === null) return;

    const delay = Math.min(Math.max(expiresAt - Date.now(), 0), MAX_TIMEOUT_MS);
    const id = window.setTimeout(() => {
      setAuthNotice("session-expired");
      clearStoredAuth();
      setAuth(null);
    }, delay);
    return () => window.clearTimeout(id);
  }, [expiresAt]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      isAuthenticated: auth !== null,
      login,
      logout,
    }),
    [auth, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
