import { isRole } from "./constants";
import type { AuthNotice, StoredAuth } from "./types";

const STORAGE_KEY = "pos.auth";
const NOTICE_KEY = "pos.auth.notice";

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

/**
 * Simpan alasan logout paksa agar halaman login bisa menampilkannya setelah redirect.
 * Memakai sessionStorage: berlaku per tab dan hilang saat tab ditutup.
 */
export function setAuthNotice(notice: AuthNotice) {
  try {
    sessionStorage.setItem(NOTICE_KEY, notice);
  } catch {
    /* penyimpanan tidak tersedia; notifikasi dilewati */
  }
}

/** Baca sekali lalu hapus, supaya notifikasi tidak muncul ulang saat halaman dimuat ulang. */
export function consumeAuthNotice(): AuthNotice | null {
  try {
    const value = sessionStorage.getItem(NOTICE_KEY);
    sessionStorage.removeItem(NOTICE_KEY);
    return value === "session-expired" ? value : null;
  } catch {
    return null;
  }
}
