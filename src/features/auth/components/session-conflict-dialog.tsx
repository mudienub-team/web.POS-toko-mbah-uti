import { MonitorSmartphoneIcon, RefreshCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { formatDateTime } from "@/lib/format";
import type { SessionConflict } from "../session-conflict";

interface SessionConflictDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conflict: SessionConflict | null;
  /** Retries the login with the credentials already typed in the form. */
  onRetry: () => void;
  isRetrying: boolean;
}

export function SessionConflictDialog({
  open,
  onOpenChange,
  conflict,
  onRetry,
  isRetrying,
}: SessionConflictDialogProps) {
  const session = conflict?.activeSession;

  return (
    <Dialog open={open} onOpenChange={(next) => !isRetrying && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <MonitorSmartphoneIcon className="size-5" />
          </div>
          <DialogTitle>Akun sedang aktif di perangkat lain</DialogTitle>
          <DialogDescription>
            Akun Kasir ini masih memiliki sesi aktif di perangkat atau browser
            lain, sehingga Anda belum dapat masuk. Keluar (logout) dari sesi
            tersebut, atau tunggu sampai sesi berakhir otomatis karena tidak
            ada aktivitas.
          </DialogDescription>
        </DialogHeader>

        {session && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-md bg-muted/60 p-3 text-sm">
            <dt className="text-muted-foreground">Masuk sejak</dt>
            <dd className="text-right font-medium">
              {formatDateTime(session.startedAt)}
            </dd>
            <dt className="text-muted-foreground">Aktivitas terakhir</dt>
            <dd className="text-right font-medium">
              {formatDateTime(session.lastActivityAt)}
            </dd>
            <dt className="text-muted-foreground">Dapat masuk lagi setelah</dt>
            <dd className="text-right font-medium">
              {formatDateTime(session.expiresAt)}
            </dd>
          </dl>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            disabled={isRetrying}
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
          <Button disabled={isRetrying} onClick={onRetry}>
            {isRetrying ? <Spinner /> : <RefreshCwIcon />}
            {isRetrying ? "Memproses..." : "Coba Masuk Lagi"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
