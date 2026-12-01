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
