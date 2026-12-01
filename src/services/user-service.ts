import api from "@/lib/axios";
import type {
  CreateUserData,
  CreateUserRequest,
  UserListData,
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
