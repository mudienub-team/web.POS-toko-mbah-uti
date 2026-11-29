import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "@/features/auth/hooks/use-auth";
import type { Role } from "@/features/auth/types";
import ForbiddenPage from "@/pages/forbidden/forbidden-page";

/**
 * Route guard.
 * - Not logged in            -> redirect to /login.
 * - Logged in, wrong role    -> render the 403 page in place (URL is kept, so
 *                               the lazy role chunk is never downloaded).
 * - Logged in, allowed role  -> render the child routes.
 * Without `allowedRoles`, any authenticated user passes.
 */
export function ProtectedRoute({ allowedRoles }: { allowedRoles?: Role[] }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <ForbiddenPage />;
  }

  return <Outlet />;
}
