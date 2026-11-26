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

const mainNav: NavItem[] = [
  { title: "Dashboard", to: "/", icon: LayoutDashboardIcon },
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
              item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);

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
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<NavLink to="/" />}>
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
        <NavGroup label="Menu Utama" items={mainNav} />
        <NavGroup label="Pengelolaan" items={manageNav} />
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
