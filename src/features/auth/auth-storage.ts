import { isRole } from "./constants";
import type { StoredAuth } from "./types";

const STORAGE_KEY = "pos.auth";

/** Dikirim oleh axios saat backend membalas 401 agar AuthProvider membersihkan state. */
export const AUTH_UNAUTHORIZED_EVENT = "auth:unauthorized";

export function getStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (
      typeof parsed.token !== "string" ||
      typeof parsed.tokenType !== "string" ||
      !parsed.user ||
      !isRole(parsed.user.role)
    ) {
      clearStoredAuth();
      return null;
    }

    if (parsed.expiresAt != null && parsed.expiresAt <= Date.now()) {
      clearStoredAuth();
      return null;
    }

    return {
      token: parsed.token,
      tokenType: parsed.tokenType,
      expiresAt: parsed.expiresAt ?? null,
      user: parsed.user,
    };
  } catch {
    clearStoredAuth();
    return null;
  }
}

export function setStoredAuth(auth: StoredAuth) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEY);
}

export const AUTH_STORAGE_KEY = STORAGE_KEY;
