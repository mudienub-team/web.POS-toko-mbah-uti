import { NavLink } from "react-router-dom";
import { StoreIcon } from "lucide-react";

import { ROLE_HOME } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  useNavigation,
  type ResolvedNavSection,
} from "@/features/navigation/use-navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { SidebarAccount } from "./sidebar-account";

function NavGroup({ section }: { section: ResolvedNavSection }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {section.items.map((item) => (
            <SidebarMenuItem key={item.to}>
              <SidebarMenuButton
                isActive={item.isActive}
                tooltip={item.title}
                render={<NavLink to={item.to} />}
              >
                <item.icon />
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { user } = useAuth();
  const { sections } = useNavigation();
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
        {/* Menu differs per role; see features/navigation/nav-config.ts */}
        {sections.map((section) => (
          <NavGroup key={section.label} section={section} />
        ))}
      </SidebarContent>

      <SidebarSeparator />
      <SidebarFooter>
        <SidebarAccount />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
