import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BanIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { deactivateProduct } from "@/services/product-service";
import type { Product } from "../types";

type DeactivateProductDialogProps = {
  product: Product;
  onClose: () => void;
  onDeactivated: () => void;
};

/** Confirmation dialog: the status only changes after the user confirms. */
export function DeactivateProductDialog({ product, onClose, onDeactivated }: DeactivateProductDialogProps) {
  const queryClient = useQueryClient();
  const { mutate, isPending, error } = useMutation({
    mutationFn: () => deactivateProduct(product.productId),
    onSuccess: async () => {
      toast.success(`Produk "${product.productName}" berhasil dinonaktifkan.`);
      onDeactivated();
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  return (
    // The dialog cannot be dismissed while the request is running.
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Nonaktifkan produk?</DialogTitle>
          <DialogDescription>
            Produk "{product.productName}" akan berstatus nonaktif. Data tidak dihapus dan tetap dapat
            dilihat melalui filter Nonaktif.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error.message}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" disabled={isPending} onClick={onClose}>Batal</Button>
          <Button variant="destructive" disabled={isPending} onClick={() => mutate()}>
            {isPending ? <Spinner /> : <BanIcon />}
            {isPending ? "Memproses..." : "Nonaktifkan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
