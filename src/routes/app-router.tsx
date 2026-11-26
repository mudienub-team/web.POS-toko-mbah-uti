import { BrowserRouter, Routes, Route } from "react-router-dom";

import { DashboardLayout } from "@/layouts/dashboard-layout";
import DashboardPage from "@/pages/dashboard/dashboard-page";
import NotFoundPage from "@/pages/not-found/not-found-page";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<DashboardPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
