import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { TextField } from "@/features/products/components/form-fields";
import { createBatch, updateBatch } from "@/services/batch-service";
import type { Batch, BatchPayload } from "../types";

type BatchFormDialogProps = {
  productId: string;
  variantId: string;
  variantName: string;
  unit: string;
  /** Omit to add a new batch. */
  batch?: Batch;
  onClose: () => void;
};

export function BatchFormDialog({ productId, variantId, variantName, unit, batch, onClose }: BatchFormDialogProps) {
  const [batchNumber, setBatchNumber] = useState(batch?.batchNumber ?? "");
  const [quantity, setQuantity] = useState(batch ? String(Number(batch.quantity)) : "");
  const [expirationDate, setExpirationDate] = useState(batch?.expirationDate ?? "");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ batchNumber?: string; quantity?: string; expirationDate?: string }>({});
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (payload: BatchPayload) => {
      if (!batch) return createBatch(productId, variantId, payload);
      // Send only what changed, so an untouched quantity never overwrites newer stock.
      const changes: Partial<BatchPayload> = {};
      if (payload.batchNumber !== batch.batchNumber) changes.batchNumber = payload.batchNumber;
      if (payload.quantity !== Number(batch.quantity)) changes.quantity = payload.quantity;
      if (payload.expirationDate !== batch.expirationDate) changes.expirationDate = payload.expirationDate;
      if (Object.keys(changes).length === 0) return null;
      return updateBatch(productId, variantId, batch.batchId, { ...changes, reason: payload.reason });
    },
    onSuccess: async (result) => {
      if (result) toast.success("Batch berhasil disimpan.");
      onClose();
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A half-typed date reads as empty, which would silently mean "never expires".
    const dateInput = event.currentTarget.elements.namedItem("expirationDate") as HTMLInputElement;
    const next = {
      batchNumber: batchNumber.trim() ? undefined : "Nomor batch wajib diisi.",
      quantity: !quantity.trim()
        ? "Jumlah stok wajib diisi."
        : !(Number(quantity) >= 0) ? "Jumlah stok tidak boleh negatif."
        : Number(quantity) > 1e9 ? "Jumlah stok terlalu besar." : undefined,
      expirationDate: dateInput.validity.badInput ? "Lengkapi tanggal atau kosongkan." : undefined,
    };
    setErrors(next);
    if (next.batchNumber || next.quantity || next.expirationDate) return;
    mutate({
      batchNumber: batchNumber.trim(),
      quantity: Number(quantity),
      expirationDate: expirationDate || null,
      reason: reason.trim() || undefined,
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{batch ? "Ubah batch" : "Tambah batch"}</DialogTitle>
          <DialogDescription>Varian {variantName}. Jumlah dihitung dalam satuan {unit}.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={isPending} className="flex flex-col gap-4">
            <TextField id="batchNumber" label="Nomor batch / lot" maxLength={100} value={batchNumber}
              error={errors.batchNumber} onChange={(e) => setBatchNumber(e.target.value)} />
            <TextField id="quantity" label={`Jumlah stok (${unit})`} type="number" min={0} step="any"
              inputMode="decimal" value={quantity} error={errors.quantity}
              onChange={(e) => setQuantity(e.target.value)} />
            <TextField id="expirationDate" name="expirationDate" label="Tanggal kedaluwarsa (opsional)" type="date"
              value={expirationDate} error={errors.expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)} />
            <TextField id="batchReason" label="Catatan alasan (opsional)" maxLength={500} value={reason}
              onChange={(e) => setReason(e.target.value)} />

            {error && (
              <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error.message}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
              <Button type="submit">
                {isPending && <Spinner />}
                Simpan batch
              </Button>
            </DialogFooter>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
