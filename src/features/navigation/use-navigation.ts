import { useMemo } from "react";
import { useLocation } from "react-router-dom";

import { ROLE_PREFIX } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NAV_SECTIONS, type NavItem } from "./nav-config";

export interface ResolvedNavItem extends NavItem {
  /** Absolute URL, including the role prefix. */
  to: string;
  isActive: boolean;
}

export interface ResolvedNavSection {
  label: string;
  items: ResolvedNavItem[];
}

/**
 * Builds the sidebar menu for the logged-in user's role and marks the entry
 * that matches the current URL as active.
 */
export function useNavigation() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  return useMemo(() => {
    if (!user) {
      return { sections: [] as ResolvedNavSection[], activeItem: undefined };
    }

    const prefix = ROLE_PREFIX[user.role];
    const sections: ResolvedNavSection[] = NAV_SECTIONS[user.role].map(
      (section) => ({
        label: section.label,
        items: section.items.map((item) => {
          const to = `${prefix}/${item.path}`;
          return {
            ...item,
            to,
            isActive: pathname === to || pathname.startsWith(`${to}/`),
          };
        }),
      }),
    );

    const activeItem = sections
      .flatMap((section) => section.items)
      .find((item) => item.isActive);

    return { sections, activeItem };
  }, [user, pathname]);
}
