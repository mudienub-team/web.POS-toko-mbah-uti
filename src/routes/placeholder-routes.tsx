import { Route } from "react-router-dom";

import type { Role } from "@/features/auth/types";
import { DASHBOARD_PATH, NAV_SECTIONS } from "@/features/navigation/nav-config";
import ComingSoonPage from "@/pages/placeholder/coming-soon-page";

/**
 * Creates a placeholder route for every sidebar entry of a role (except the
 * dashboard), so each menu link opens a page instead of a 404. Replace an
 * entry with its real page route once that page exists.
 */
export function renderPlaceholderRoutes(role: Role) {
  return NAV_SECTIONS[role]
    .flatMap((section) => section.items)
    .filter((item) => item.path !== DASHBOARD_PATH)
    .map((item) => (
      <Route key={item.path} path={item.path} element={<ComingSoonPage />} />
    ));
}
