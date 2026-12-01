import { UserCheckIcon, UserXIcon } from "lucide-react";
import { toast } from "sonner";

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
import { useUpdateUserStatus } from "../hooks/use-update-user-status";
import type { ManagedUser, ToggleableStatus } from "../types";

type ToggleStatusDialogProps = {
  /** The account whose status will change. Mount with `key={user.userId}` to reset state. */
  user: ManagedUser;
  onOpenChange: (open: boolean) => void;
};

/** Confirmation dialog: the status only changes after the user confirms. */
export function ToggleStatusDialog({
  user,
  onOpenChange,
}: ToggleStatusDialogProps) {
  const { mutate, isPending, error } = useUpdateUserStatus();

  const isDeactivating = user.accountStatus === "active";
  const nextStatus: ToggleableStatus = isDeactivating ? "inactive" : "active";

  const handleConfirm = () => {
    mutate(
      { userId: user.userId, payload: { status: nextStatus } },
      {
        onSuccess: ({ data }) => {
          toast.success(
            data.user.accountStatus === "active"
              ? `Akun "${data.user.username}" berhasil diaktifkan.`
              : `Akun "${data.user.username}" berhasil dinonaktifkan.`,
          );
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog
      open
      // The dialog cannot be dismissed while the request is running.
      onOpenChange={(next) => !isPending && onOpenChange(next)}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {isDeactivating ? "Nonaktifkan akun?" : "Aktifkan akun?"}
          </DialogTitle>
          <DialogDescription>
            {isDeactivating
              ? `Akun "${user.username}" (${user.identityData}) tidak akan bisa masuk dan semua sesi aktifnya akan diakhiri. Data akun tidak dihapus dan dapat diaktifkan kembali kapan saja.`
              : `Akun "${user.username}" (${user.identityData}) akan bisa masuk lagi ke aplikasi. Pengguna perlu login ulang.`}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p
            role="alert"
            className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error.message}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Batal
          </Button>
          <Button
            variant={isDeactivating ? "destructive" : "default"}
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending ? (
              <Spinner />
            ) : isDeactivating ? (
              <UserXIcon />
            ) : (
              <UserCheckIcon />
            )}
            {isPending
              ? "Memproses..."
              : isDeactivating
                ? "Nonaktifkan"
                : "Aktifkan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
