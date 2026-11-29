import { Navigate } from "react-router-dom";

import { ROLE_HOME } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? ROLE_HOME[user.role] : "/login"} replace />;
}
