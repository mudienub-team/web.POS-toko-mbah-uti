import { Navigate, Outlet } from "react-router-dom";

import { ROLE_HOME } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";
import type { Role } from "@/features/auth/types";

export function ProtectedRoute({ allowedRoles }: { allowedRoles?: Role[] }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return <Outlet />;
}
