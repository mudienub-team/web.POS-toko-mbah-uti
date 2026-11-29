import type { AuthNotice, Role } from "./types";

/** Prefix URL tiap role. Semua halaman sebuah role berada di bawah prefix ini. */
export const ROLE_PREFIX = {
  admin: "/adm",
  owner: "/own",
  kasir: "/csh",
} as const satisfies Record<Role, string>;

/** Halaman awal tiap role (tujuan setelah login / redirect dari role yang salah). */
export const ROLE_HOME: Record<Role, string> = {
  admin: `${ROLE_PREFIX.admin}/dashboard`,
  owner: `${ROLE_PREFIX.owner}/dashboard`,
  kasir: `${ROLE_PREFIX.kasir}/dashboard`,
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
