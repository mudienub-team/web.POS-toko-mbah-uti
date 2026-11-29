export type Role = "admin" | "owner" | "kasir";

/** Alasan pengguna dikeluarkan secara paksa; ditampilkan sebagai notifikasi di halaman login. */
export type AuthNotice = "session-expired";

export interface AuthUser {
  userId: string;
  username: string;
  identityData: string;
  role: Role;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginData {
  token: string;
  tokenType: string;
  expiresIn: string | number;
  user: AuthUser;
}

export interface StoredAuth {
  token: string;
  tokenType: string;
  /** Epoch ms, null jika backend tidak memberi masa berlaku yang bisa dibaca. */
  expiresAt: number | null;
  user: AuthUser;
}
