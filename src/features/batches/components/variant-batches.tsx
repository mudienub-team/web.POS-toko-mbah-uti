import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Variant } from "@/features/products/types";
import { getBatches, updateBatch } from "@/services/batch-service";
import type { Batch } from "../types";
import { BatchFormDialog } from "./batch-form-dialog";
import { ExpiryStatus } from "./expiry-status";

const PAGE_SIZE = 10;
const formatQuantity = (value: string) => Number(value).toLocaleString("id-ID", { maximumFractionDigits: 4 });

export function VariantBatches({ productId, variant }: { productId: string; variant: Variant }) {
  const [page, setPage] = useState(1);
  /** "new" opens an empty form. */
  const [editing, setEditing] = useState<Batch | "new" | null>(null);
  const queryClient = useQueryClient();

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["products", "batches", productId, variant.variantId, page],
    queryFn: () => getBatches(productId, variant.variantId, { page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const totalPages = data?.pagination?.totalPages ?? 1;

  const toggleStatus = useMutation({
    mutationFn: (batch: Batch) =>
      updateBatch(productId, variant.variantId, batch.batchId, {
        status: batch.status === "active" ? "inactive" : "active",
      }),
    onSuccess: async () => {
      toast.success("Status batch diperbarui.");
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const message = error?.message ?? (isPending ? "Memuat batch..." : !data?.batches.length ? "Belum ada batch. Tambahkan batch pertama untuk varian ini." : null);

  return (
    <section className="flex flex-col gap-2" aria-label={`Batch ${variant.variantName}`}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-medium">{variant.variantName}</h2>
          <p className="text-sm text-muted-foreground">
            Total stok: {data ? `${formatQuantity(data.stockQuantity)} ${variant.unit}` : "-"}
          </p>
        </div>
        <Button size="sm" onClick={() => setEditing("new")}>
          <PlusIcon />
          Tambah batch
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nomor batch</TableHead>
              <TableHead className="text-right">Jumlah stok</TableHead>
              <TableHead>Kedaluwarsa</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {message ? (
              <TableRow>
                <TableCell colSpan={5} className="h-20 text-center text-muted-foreground">
                  {message}
                  {error && <Button variant="link" onClick={() => refetch()}>Coba lagi</Button>}
                </TableCell>
              </TableRow>
            ) : (
              data!.batches.map((batch) => (
                <TableRow key={batch.batchId} className={batch.status === "inactive" ? "text-muted-foreground" : ""}>
                  <TableCell className="font-medium">{batch.batchNumber}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatQuantity(batch.quantity)} {variant.unit}
                  </TableCell>
                  <TableCell><ExpiryStatus batch={batch} /></TableCell>
                  <TableCell>{batch.status === "active" ? "Aktif" : "Nonaktif"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(batch)}>
                      <PencilIcon />
                      Ubah
                    </Button>
                    <Button variant="ghost" size="sm" disabled={toggleStatus.isPending}
                      onClick={() => toggleStatus.mutate(batch)}>
                      {batch.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm text-muted-foreground">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
          Halaman {page} dari {totalPages}
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Berikutnya</Button>
        </div>
      )}

      {editing && (
        <BatchFormDialog productId={productId} variantId={variant.variantId} variantName={variant.variantName}
          unit={variant.unit} batch={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </section>
  );
}
