import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { ROLE_HOME } from "@/features/auth/constants";
import NotFoundPage from "@/pages/not-found/not-found-page";
import { renderPlaceholderRoutes } from "./placeholder-routes";

const OwnerDashboardPage = lazy(
  () => import("@/pages/dashboard/owner-dashboard-page"),
);

/**
 * Seluruh route role owner (prefix `/own`). Modul ini di-load lazy dari
 * app-router, jadi hanya diunduh setelah guard role lolos. Path di bawah relatif
 * terhadap prefix.
 */
export default function OwnerRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to={ROLE_HOME.owner} replace />} />
      <Route path="dashboard" element={<OwnerDashboardPage />} />
      {renderPlaceholderRoutes("owner")}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
