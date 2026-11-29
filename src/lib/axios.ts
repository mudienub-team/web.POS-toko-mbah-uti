import axios, { isAxiosError } from "axios";
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearStoredAuth,
  getStoredAuth,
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

    // Token ditolak/kedaluwarsa: bersihkan sesi (kecuali saat memang sedang login).
    const isLoginRequest = error.config?.url?.includes("/auth/login");
    if (status === 401 && !isLoginRequest) {
      clearStoredAuth();
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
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
