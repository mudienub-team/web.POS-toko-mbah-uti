import { Navigate, Outlet } from "react-router-dom";

import { ROLE_HOME } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function GuestRoute() {
  const { user } = useAuth();

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return <Outlet />;
}
