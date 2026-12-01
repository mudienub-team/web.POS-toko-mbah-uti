import { ROLE_LABEL } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar";

/** Returns up to two uppercase initials from a display name. */
function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

/** Account info card shown at the bottom of the sidebar (avatar only when collapsed). */
export function SidebarAccount() {
  const { user } = useAuth();
  if (!user) return null;

  const displayName = user.identityData || user.username;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="flex items-center gap-2 rounded-md p-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-medium text-sidebar-primary-foreground">
            {getInitials(displayName) || "?"}
          </div>
          <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium">{displayName}</span>
            <span className="truncate text-xs text-muted-foreground">
              @{user.username} · {ROLE_LABEL[user.role]}
            </span>
          </div>
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
