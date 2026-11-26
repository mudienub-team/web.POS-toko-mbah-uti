import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-6xl font-semibold tracking-tight">404</p>
      <h1 className="text-xl font-medium">Halaman tidak ditemukan</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
      </p>
      <Link to="/" className={cn(buttonVariants(), "mt-2")}>
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
