import { ApiError } from "@/lib/axios";
import type { ActiveSessionInfo } from "./types";

const SESSION_CONFLICT_CODE = "SESSION_ALREADY_ACTIVE";

export interface SessionConflict {
  /** Null when the server answered 409 without session details. */
  activeSession: ActiveSessionInfo | null;
}

function isActiveSessionInfo(value: unknown): value is ActiveSessionInfo {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.startedAt === "string" &&
    typeof record.lastActivityAt === "string" &&
    typeof record.expiresAt === "string"
  );
}

/**
 * Returns the conflict info when the error is a login rejected with HTTP 409
 * (account already active in another session), otherwise null. A 409 whose
 * body does not match the contract still counts, just without details.
 */
export function getSessionConflict(error: unknown): SessionConflict | null {
  if (!(error instanceof ApiError) || error.status !== 409) return null;

  const payload = error.data?.data;
  if (typeof payload !== "object" || payload === null) {
    return { activeSession: null };
  }

  const { code, activeSession } = payload as Record<string, unknown>;
  return {
    activeSession:
      code === SESSION_CONFLICT_CODE && isActiveSessionInfo(activeSession)
        ? activeSession
        : null,
  };
}
