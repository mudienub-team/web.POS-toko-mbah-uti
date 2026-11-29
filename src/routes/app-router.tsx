import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { ROLE_PREFIX } from "@/features/auth/constants";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import ForbiddenPage from "@/pages/forbidden/forbidden-page";
import LoginPage from "@/pages/login/login-page";
import NotFoundPage from "@/pages/not-found/not-found-page";

import { GuestRoute } from "./guest-route";
import { ProtectedRoute } from "./protected-route";
import { RootRedirect } from "./root-redirect";

// Route tiap role dipecah jadi chunk sendiri; baru diunduh saat guard role lolos.
const AdminRoutes = lazy(() => import("./admin-routes"));
const OwnerRoutes = lazy(() => import("./owner-routes"));
const KasirRoutes = lazy(() => import("./kasir-routes"));

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/403" element={<ForbiddenPage />} />
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path={`${ROLE_PREFIX.admin}/*`} element={<AdminRoutes />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["owner"]} />}>
              <Route path={`${ROLE_PREFIX.owner}/*`} element={<OwnerRoutes />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["kasir"]} />}>
              <Route path={`${ROLE_PREFIX.kasir}/*`} element={<KasirRoutes />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
