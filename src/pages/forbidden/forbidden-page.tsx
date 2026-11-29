import { Link, useNavigate } from "react-router-dom";
import { ShieldAlertIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { ROLE_HOME, ROLE_LABEL } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";

/**
 * 403 page. Rendered in place by the role guard (the URL is kept), and also
 * reachable directly at `/403`. It is meant to be shown inside the dashboard
 * layout, so it fills the available space instead of the whole viewport.
 */
export default function ForbiddenPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const home = user ? ROLE_HOME[user.role] : "/";

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlertIcon className="size-7" />
      </div>
      <p className="text-6xl font-semibold tracking-tight">403</p>
      <h1 className="text-xl font-medium">Akses ditolak</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        {user
          ? `Role ${ROLE_LABEL[user.role]} tidak memiliki izin untuk membuka halaman ini.`
          : "Anda tidak memiliki izin untuk membuka halaman ini."}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Kembali
        </Button>
        <Link to={home} className={cn(buttonVariants())}>
          Ke Dashboard Saya
        </Link>
      </div>
    </div>
  );
}
