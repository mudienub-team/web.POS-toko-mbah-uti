import type { Role } from "./types";

export const ROLE_HOME: Record<Role, string> = {
  admin: "/dashboard/admin",
  owner: "/dashboard/owner",
  kasir: "/dashboard/kasir",
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  owner: "Owner",
  kasir: "Kasir",
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && value in ROLE_HOME;
}
