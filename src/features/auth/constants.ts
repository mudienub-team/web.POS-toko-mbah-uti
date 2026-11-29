import type { AuthNotice, Role } from "./types";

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

export const AUTH_NOTICE_MESSAGE: Record<
  AuthNotice,
  { title: string; description: string }
> = {
  "session-expired": {
    title: "Sesi Anda telah berakhir",
    description: "Silakan masuk kembali untuk melanjutkan.",
  },
};
