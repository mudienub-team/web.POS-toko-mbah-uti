import { StoreIcon } from "lucide-react";

import { ThemeToggle } from "@/components/molecules/theme-toggle";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";
import { useAuthNotice } from "@/features/auth/hooks/use-auth-notice";

export default function LoginPage() {
  useAuthNotice();

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <StoreIcon />
          </div>
          <p className="text-sm font-medium">Toko Mbah Uti Setro</p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Masuk ke akun Anda</CardTitle>
            <CardDescription>
              Gunakan username dan password yang terdaftar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
