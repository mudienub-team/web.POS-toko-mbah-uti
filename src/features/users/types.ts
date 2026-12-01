import type { Role } from "@/features/auth/types";

/** Account status as returned by the backend. Unknown values are tolerated. */
export type AccountStatus = "active" | "inactive" | (string & {});

export interface ManagedUser {
  userId: string;
  username: string;
  identityData: string;
  role: Role;
  accountStatus: AccountStatus;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserListData {
  users: ManagedUser[];
  pagination: Pagination;
}

export interface UserListParams {
  page?: number;
  limit?: number;
  role?: Role;
  search?: string;
}

export interface CreateUserRequest {
  username: string;
  identityData: string;
  password: string;
  role: Role;
}

export interface CreateUserData {
  user: ManagedUser;
}

/** Partial update: send only the fields that changed (at least one). */
export interface UpdateUserRequest {
  username?: string;
  identityData?: string;
  role?: Role;
}

export interface UpdateUserData {
  user: ManagedUser;
  /** Fields the server actually changed; empty when nothing changed. */
  changedFields: ("username" | "identityData" | "role")[];
}
