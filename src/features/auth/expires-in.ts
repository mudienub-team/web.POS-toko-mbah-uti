const UNIT_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
  w: 7 * 24 * 60 * 60 * 1000,
} as const;

/** "1d" | "2h" | "30m" | "3600" (detik) -> milidetik. null jika tidak terbaca. */
export function parseExpiresIn(value: string | number): number | null {
  if (typeof value === "number") return value * 1000;

  const match = /^(\d+)\s*([smhdw])?$/i.exec(value.trim());
  if (!match) return null;

  const amount = Number(match[1]);
  const unit = match[2]?.toLowerCase() as keyof typeof UNIT_MS | undefined;
  return unit ? amount * UNIT_MS[unit] : amount * 1000;
}

/** Baca klaim `exp` (detik) dari JWT tanpa verifikasi, sebagai cadangan. */
export function getJwtExpiry(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const { exp } = JSON.parse(json) as { exp?: unknown };
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function resolveExpiresAt(
  expiresIn: string | number,
  token: string,
): number | null {
  const ms = parseExpiresIn(expiresIn);
  if (ms !== null) return Date.now() + ms;
  return getJwtExpiry(token);
}
