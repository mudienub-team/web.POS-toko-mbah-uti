import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { ROLE_HOME } from "@/features/auth/constants";
import NotFoundPage from "@/pages/not-found/not-found-page";
import { renderPlaceholderRoutes } from "./placeholder-routes";

const KasirDashboardPage = lazy(
  () => import("@/pages/dashboard/kasir-dashboard-page"),
);

/**
 * Seluruh route role kasir (prefix `/csh`). Modul ini di-load lazy dari
 * app-router, jadi hanya diunduh setelah guard role lolos. Path di bawah relatif
 * terhadap prefix.
 */
export default function KasirRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to={ROLE_HOME.kasir} replace />} />
      <Route path="dashboard" element={<KasirDashboardPage />} />
      {renderPlaceholderRoutes("kasir")}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
