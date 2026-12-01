import { useState } from "react";
import { LogOutIcon, UserIcon } from "lucide-react";

import { ThemeToggle } from "@/components/molecules/theme-toggle";
import { ROLE_LABEL } from "@/features/auth/constants";
import { LogoutDialog } from "@/features/auth/components/logout-dialog";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useNavigation } from "@/features/navigation/use-navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeader() {
  const { user } = useAuth();
  const { activeItem } = useNavigation();
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mx-1 h-4 self-center" />
      {/* Current page title; falls back to the store name on pages outside the menu. */}
      <span className="text-sm font-medium">
        {activeItem?.title ?? "Toko Mbah Uti Setro"}
      </span>

      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="Menu akun" />
            }
          >
            <UserIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-0.5">
                <span className="truncate text-sm font-medium text-foreground">
                  {user?.identityData ?? "Akun Saya"}
                </span>
                {user && (
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    @{user.username} · {ROLE_LABEL[user.role]}
                  </span>
                )}
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserIcon />
              Profil
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => setLogoutOpen(true)}>
              <LogOutIcon />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </header>
  );
}
