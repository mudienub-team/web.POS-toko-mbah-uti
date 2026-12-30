import {
  BarChart3Icon,
  BoxIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ShoppingCartIcon,
  TagIcon,
  TagsIcon,
  TrendingUpIcon,
  TruckIcon,
  UserCogIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import type { Role } from "@/features/auth/types";

/** A single sidebar menu entry. `path` is relative to the role prefix (e.g. "products"). */
export interface NavItem {
  title: string;
  path: string;
  icon: LucideIcon;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

/** Path segment of the dashboard page, shared by every role. */
export const DASHBOARD_PATH = "dashboard";

const dashboardItem: NavItem = {
  title: "Dashboard",
  path: DASHBOARD_PATH,
  icon: LayoutDashboardIcon,
};

/**
 * Single source of truth for the sidebar menu of each role.
 * To add or remove a menu entry, edit this map only: the sidebar, the page
 * title in the header, and the placeholder routes are all derived from it.
 */
export const NAV_SECTIONS: Record<Role, NavSection[]> = {
  admin: [
    { label: "Menu Utama", items: [dashboardItem] },
    {
      label: "Pengelolaan",
      items: [
        { title: "Pengguna", path: "users", icon: UserCogIcon },
        { title: "Produk", path: "products", icon: PackageIcon },
        { title: "Kategori", path: "categories", icon: TagsIcon },
        { title: "Merek", path: "brands", icon: TagIcon },
        { title: "Supplier", path: "suppliers", icon: TruckIcon },
        { title: "Stok", path: "stock", icon: BoxIcon },
      ],
    },
  ],
  owner: [
    { label: "Menu Utama", items: [dashboardItem] },
    {
      label: "Laporan",
      items: [
        { title: "Laporan Penjualan", path: "reports/sales", icon: BarChart3Icon },
        { title: "Laporan Stok", path: "reports/stock", icon: BoxIcon },
        { title: "Laporan Laba", path: "reports/profit", icon: TrendingUpIcon },
      ],
    },
    {
      label: "Data Toko",
      items: [
        { title: "Produk", path: "products", icon: PackageIcon },
        { title: "Pegawai", path: "employees", icon: UsersIcon },
      ],
    },
  ],
  kasir: [
    { label: "Menu Utama", items: [dashboardItem] },
    {
      label: "Transaksi",
      items: [
        { title: "Kasir", path: "cashier", icon: ShoppingCartIcon },
        { title: "Riwayat Transaksi", path: "transactions", icon: HistoryIcon },
      ],
    },
  ],
};
