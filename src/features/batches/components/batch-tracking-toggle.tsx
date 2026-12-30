import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { TextField } from "@/features/products/components/form-fields";
import type { Product } from "@/features/products/types";
import { ApiError } from "@/lib/axios";
import { setBatchTracking } from "@/services/batch-service";

export function BatchTrackingToggle({ product }: { product: Product }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const queryClient = useQueryClient();
  const enable = !product.isBatchTracked;

  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: () => setBatchTracking(product.productId, enable, reason.trim() || undefined),
    onSuccess: async () => {
      toast.success(enable ? "Pengelolaan per batch diaktifkan." : "Pengelolaan per batch dinonaktifkan.");
      setIsConfirming(false);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // On a 409 the server lists the variants whose stock differs from their batch total.
  const data = error instanceof ApiError && error.status === 409 ? error.data?.data : null;
  const mismatchedIds = (data as { variantIds?: string[] } | null | undefined)?.variantIds ?? [];
  const mismatched = product.variants.filter((v) => mismatchedIds.includes(v.variantId));

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
      <div>
        <Label htmlFor="batch-tracking">Kelola per batch / lot</Label>
        <p className="text-sm text-muted-foreground">
          Stok dicatat per nomor batch beserta tanggal kedaluwarsanya.
        </p>
      </div>
      <Switch id="batch-tracking" checked={product.isBatchTracked}
        onCheckedChange={() => { reset(); setReason(""); setIsConfirming(true); }} />

      <Dialog open={isConfirming} onOpenChange={(open) => !open && !isPending && setIsConfirming(false)}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{enable ? "Aktifkan" : "Nonaktifkan"} pengelolaan batch?</DialogTitle>
            <DialogDescription>
              {enable
                ? `Stok "${product.productName}" akan dikelola per batch. Stok tiap varian harus sama dengan total batchnya.`
                : `Stok "${product.productName}" tidak lagi ditampilkan per batch.`}
            </DialogDescription>
          </DialogHeader>

          <TextField id="trackingReason" label="Catatan alasan (opsional)" maxLength={500} value={reason}
            disabled={isPending} onChange={(e) => setReason(e.target.value)} />

          {error && (
            <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <p>{error.message}</p>
              {mismatched.length > 0 && (
                <p>
                  Varian yang belum cocok:{" "}
                  {mismatched.map((v) => `${v.variantName} (stok ${Number(v.stockQuantity)} ${v.unit})`).join(", ")}.
                </p>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" disabled={isPending} onClick={() => setIsConfirming(false)}>Batal</Button>
            <Button disabled={isPending} onClick={() => mutate()}>
              {isPending && <Spinner />}
              {enable ? "Aktifkan" : "Nonaktifkan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
