import type { AuthUser } from "@/features/auth/types";
import type { ManagedUser } from "./types";

/** Only an owner may edit an owner account (backend rule). */
export function canEditUser(actor: AuthUser | null, target: ManagedUser): boolean {
  if (!actor) return false;
  return target.role !== "owner" || actor.role === "owner";
}

/** Nobody may change their own role, and only an owner may grant the owner role. */
export function getRoleLockReason(
  actor: AuthUser | null,
  target: ManagedUser,
): string | null {
  if (actor && actor.userId === target.userId) {
    return "Anda tidak dapat mengubah role akun sendiri.";
  }
  return null;
}

/**
 * Returns why the actor cannot change the status of the target account, or
 * null when allowed. Backend rules: no one can change their own status, and
 * only an owner can change an owner account.
 */
export function getStatusLockReason(
  actor: AuthUser | null,
  target: ManagedUser,
): string | null {
  if (!actor) return "Anda belum masuk.";
  if (actor.userId === target.userId) {
    return "Anda tidak dapat mengubah status akun sendiri.";
  }
  if (target.role === "owner" && actor.role !== "owner") {
    return "Hanya Owner yang dapat mengubah status akun Owner.";
  }
  return null;
}
