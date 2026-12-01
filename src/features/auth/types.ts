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

/** Details of the session that is blocking a new login (HTTP 409 SESSION_ALREADY_ACTIVE). All timestamps are ISO 8601 UTC. */
export interface ActiveSessionInfo {
  sessionId: string;
  startedAt: string;
  lastActivityAt: string;
  /** The lock is released at this time if the session stays idle. */
  expiresAt: string;
}
