import { BrowserRouter, Route, Routes } from "react-router-dom";

import { DashboardLayout } from "@/layouts/dashboard-layout";
import AdminDashboardPage from "@/pages/dashboard/admin-dashboard-page";
import KasirDashboardPage from "@/pages/dashboard/kasir-dashboard-page";
import OwnerDashboardPage from "@/pages/dashboard/owner-dashboard-page";
import LoginPage from "@/pages/login/login-page";
import NotFoundPage from "@/pages/not-found/not-found-page";

import { GuestRoute } from "./guest-route";
import { ProtectedRoute } from "./protected-route";
import { RootRedirect } from "./root-redirect";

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
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/dashboard/admin" element={<AdminDashboardPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["owner"]} />}>
              <Route path="/dashboard/owner" element={<OwnerDashboardPage />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["kasir"]} />}>
              <Route path="/dashboard/kasir" element={<KasirDashboardPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
