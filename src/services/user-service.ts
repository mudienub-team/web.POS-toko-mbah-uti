import api from "@/lib/axios";
import type {
  CreateUserData,
  CreateUserRequest,
  UserListData,
  UpdateUserData,
  UpdateUserRequest,
  UpdateUserStatusData,
  UpdateUserStatusRequest,
  UserListParams,
} from "@/features/users/types";
import type { ApiResponse } from "@/types/api";

/** Fetches a paginated list of user accounts. */
export async function getUsers(
  params: UserListParams = {},
): Promise<ApiResponse<UserListData>> {
  return (await api.get<ApiResponse<UserListData>>("/users", { params })).data;
}

/** Creates a new user account. Rejects with a 409 ApiError if the username is taken. */
export async function createUser(
  payload: CreateUserRequest,
): Promise<ApiResponse<CreateUserData>> {
  return (await api.post<ApiResponse<CreateUserData>>("/users", payload)).data;
}

/** Updates the profile and/or role of a user. Send only the changed fields. */
export async function updateUser(
  userId: string,
  payload: UpdateUserRequest,
): Promise<ApiResponse<UpdateUserData>> {
  return (
    await api.patch<ApiResponse<UpdateUserData>>(`/users/${userId}`, payload)
  ).data;
}

/** Activates or deactivates (soft disable) an account. The record is never deleted. */
export async function updateUserStatus(
  userId: string,
  payload: UpdateUserStatusRequest,
): Promise<ApiResponse<UpdateUserStatusData>> {
  return (
    await api.patch<ApiResponse<UpdateUserStatusData>>(
      `/users/${userId}/status`,
      payload,
    )
  ).data;
}
