import { NavLink, useLocation } from "react-router-dom";
import {
  BarChart3Icon,
  BoxIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ShoppingCartIcon,
  StoreIcon,
  type LucideIcon,
} from "lucide-react";

import { ROLE_HOME } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

type NavItem = {
  title: string;
  to: string;
  icon: LucideIcon;
};

const mainNav = (dashboardPath: string): NavItem[] => [
  { title: "Dashboard", to: dashboardPath, icon: LayoutDashboardIcon },
  { title: "Kasir", to: "/kasir", icon: ShoppingCartIcon },
];

const manageNav: NavItem[] = [
  { title: "Produk", to: "/produk", icon: PackageIcon },
  { title: "Stok", to: "/stok", icon: BoxIcon },
  { title: "Laporan", to: "/laporan", icon: BarChart3Icon },
];

function NavGroup({ label, items }: { label: string; items: NavItem[] }) {
  const { pathname } = useLocation();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const isActive =
              pathname === item.to || pathname.startsWith(`${item.to}/`);

            return (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  isActive={isActive}
                  tooltip={item.title}
                  render={<NavLink to={item.to} />}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { user } = useAuth();
  const home = user ? ROLE_HOME[user.role] : "/";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<NavLink to={home} />}>
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <StoreIcon />
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-medium">Toko Mbah Uti</span>
                <span className="truncate text-xs text-muted-foreground">
                  POS Ritel
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavGroup label="Menu Utama" items={mainNav(home)} />
        <NavGroup label="Pengelolaan" items={manageNav} />
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
