import axios, { isAxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearStoredAuth,
  getStoredAuth,
  setAuthNotice,
} from "@/features/auth/auth-storage";
import type { ApiErrorBody } from "@/types/api";

/** Uniform error for all requests, so the UI only needs to handle a single type. */
export class ApiError extends Error {
  status?: number;
  data?: ApiErrorBody;

  constructor(message: string, status?: number, data?: ApiErrorBody) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/** Endpoint yang 401-nya bukan berarti "sesi berakhir" (salah password / logout). */
const AUTH_ENDPOINTS = ["/auth/login", "/auth/logout"];

function handleUnauthorized(config?: InternalAxiosRequestConfig) {
  const current = getStoredAuth();
  // Sudah ditangani (mis. beberapa request paralel sama-sama 401) atau memang belum login.
  if (!current) return;

  // Abaikan 401 dari request lama yang memakai token berbeda (mis. setelah login ulang).
  const sent = config?.headers?.Authorization;
  if (sent && String(sent) !== `${current.tokenType} ${current.token}`) return;

  setAuthNotice("session-expired");
  clearStoredAuth();
  // AuthProvider mereset state -> ProtectedRoute mengarahkan ke /login.
  window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
}

api.interceptors.request.use((config) => {
  const auth = getStoredAuth();
  if (auth) {
    config.headers.Authorization = `${auth.tokenType} ${auth.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!isAxiosError<ApiErrorBody>(error)) {
      return Promise.reject(error);
    }

    if (!error.response) {
      return Promise.reject(
        new ApiError(
          error.code === "ECONNABORTED"
            ? "Permintaan ke server melebihi batas waktu."
            : "Tidak dapat terhubung ke server.",
        ),
      );
    }

    const { status, data } = error.response;

    // Token ditolak / sesi tidak valid / idle terlalu lama: bersihkan sesi lokal lalu redirect.
    const isAuthEndpoint = AUTH_ENDPOINTS.some((path) =>
      error.config?.url?.includes(path),
    );
    if (status === 401 && !isAuthEndpoint) {
      handleUnauthorized(error.config);
    }

    return Promise.reject(
      new ApiError(
        data?.message ?? `Terjadi kesalahan (${status}).`,
        status,
        data,
      ),
    );
  },
);

export default api;
