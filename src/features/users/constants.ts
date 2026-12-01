import type { Role } from "@/features/auth/types";

/** Roles that can be assigned when creating an account, in display order. */
export const ASSIGNABLE_ROLES: Role[] = ["admin", "kasir", "owner"];

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 100;
export const NAME_MAX_LENGTH = 255;
export const PASSWORD_MIN_LENGTH = 8;

/** Same rule as the backend: letters, digits, dot, underscore and hyphen. */
export const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;

export const USERS_PAGE_SIZE = 10;

/** Display label of each account status (UI text is Indonesian). */
export const ACCOUNT_STATUS_LABEL: Record<string, string> = {
  active: "Aktif",
  inactive: "Nonaktif",
};
