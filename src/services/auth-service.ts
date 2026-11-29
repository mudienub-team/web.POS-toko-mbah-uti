import api, { ApiError } from "@/lib/axios";
import { isRole } from "@/features/auth/constants";
import type { LoginData, LoginRequest } from "@/features/auth/types";
import type { ApiResponse } from "@/types/api";


export async function login(
  payload: LoginRequest,
): Promise<ApiResponse<LoginData>> {
  const response = (await api.post<ApiResponse<LoginData>>("/auth/login", payload)).data;

  if (!isRole(response.data?.user?.role)) {
    throw new ApiError("Role pengguna tidak dikenali oleh aplikasi.");
  }

  return response;
}
