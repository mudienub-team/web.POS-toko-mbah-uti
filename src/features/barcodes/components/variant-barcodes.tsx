import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { TextField } from "@/features/products/components/form-fields";
import type { Variant } from "@/features/products/types";
import { createBarcode, getBarcodes, updateBarcode } from "@/services/barcode-service";
import type { Barcode } from "../types";
import { BarcodeField } from "./barcode-field";

type VariantBarcodesProps = { productId: string; variant: Variant; autoFocus?: boolean };

export function VariantBarcodes({ productId, variant, autoFocus }: VariantBarcodesProps) {
  const { variantId, variantName, unit } = variant;
  const [editing, setEditing] = useState<Barcode | null>(null);
  const [reason, setReason] = useState("");
  const queryClient = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey: ["products", "barcodes", productId, variantId],
    queryFn: () => getBarcodes(productId, variantId),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["products", "barcodes", productId, variantId] });
  const closeEditor = () => {
    setEditing(null);
    setReason("");
  };

  return (
    <Card>
      <CardHeader><CardTitle>{variantName} ({unit})</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        {error ? (
          <p className="text-sm text-destructive">
            {error.message}
            <Button variant="link" onClick={() => refetch()}>Coba lagi</Button>
          </p>
        ) : !data?.length ? (
          <p className="text-sm text-muted-foreground">{data ? "Belum ada barcode." : "Memuat barcode..."}</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {data.map((barcode) => (
              <li key={barcode.barcodeId} className="flex items-center justify-between gap-2 px-3 py-2">
                <span className="font-mono text-sm break-all">{barcode.barcodeValue}</span>
                <Button variant="ghost" size="sm" aria-label={`Ubah barcode ${barcode.barcodeValue}`}
                  onClick={() => setEditing(barcode)}>
                  <PencilIcon />
                  Ubah
                </Button>
              </li>
            ))}
          </ul>
        )}

        <BarcodeField id={`barcode-${variantId}`} label={`Barcode baru untuk ${variantName}`}
          productId={productId} variantId={variantId} autoFocus={autoFocus}
          save={(value) => createBarcode(productId, variantId, value)}
          onSaved={(value) => {
            toast.success(`Barcode ${value} didaftarkan pada ${variantName}.`);
            void refresh();
          }}>
          {(isPending) => (
            <Button type="submit" className="self-start" disabled={isPending}>Daftarkan barcode</Button>
          )}
        </BarcodeField>

        {editing && (
          <Dialog open onOpenChange={(open) => !open && closeEditor()}>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>Ubah barcode</DialogTitle>
                <DialogDescription>
                  Varian {variantName}. Barcode saat ini: {editing.barcodeValue}
                </DialogDescription>
              </DialogHeader>
              <BarcodeField id="editBarcode" label="Barcode pengganti" productId={productId}
                variantId={variantId} initialValue={editing.barcodeValue} autoFocus
                save={async (value) => {
                  if (value === editing.barcodeValue) return;
                  await updateBarcode(productId, variantId, editing.barcodeId, {
                    barcodeValue: value,
                    reason: reason.trim() || undefined,
                  });
                }}
                onSaved={(value) => {
                  if (value !== editing.barcodeValue) toast.success("Barcode diperbarui.");
                  closeEditor();
                  void refresh();
                }}>
                {(isPending) => (
                  <>
                    <TextField id="barcodeReason" label="Catatan alasan (opsional)" maxLength={500}
                      value={reason} onChange={(e) => setReason(e.target.value)} />
                    <DialogFooter>
                      <Button type="button" variant="outline" disabled={isPending} onClick={closeEditor}>Batal</Button>
                      <Button type="submit" disabled={isPending}>Simpan barcode</Button>
                    </DialogFooter>
                  </>
                )}
              </BarcodeField>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
