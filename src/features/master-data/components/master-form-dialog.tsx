import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { TextField } from "@/features/products/components/form-fields";
import { saveMasterItem } from "@/services/master-data-service";
import { NAME_MAX_LENGTH, RESOURCES, type MasterItem, type ResourceKind } from "../resources";

type MasterFormDialogProps = {
  kind: ResourceKind;
  /** Omit to add a new item. */
  item?: MasterItem;
  onClose: () => void;
};

export function MasterFormDialog({ kind, item, onClose }: MasterFormDialogProps) {
  const { label } = RESOURCES[kind];
  const [name, setName] = useState(item?.name ?? "");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (nextName: string) => saveMasterItem(kind, nextName, item?.id),
    onSuccess: () => {
      // Refresh the table, every dropdown, and product rows that show this name.
      void queryClient.invalidateQueries({ queryKey: ["master-data", kind] });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(`${label} berhasil disimpan.`);
      onClose();
    },
    onError: (apiError) => setError(apiError.message),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError(`Nama ${label.toLowerCase()} wajib diisi.`);
    mutate(trimmed);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{item ? "Ubah" : "Tambah"} {label}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <TextField id="master-name" label={`Nama ${label.toLowerCase()}`} autoFocus autoComplete="off"
            maxLength={NAME_MAX_LENGTH} value={name} error={error} disabled={isPending}
            onChange={(e) => { setName(e.target.value); setError(""); }} />
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>Batal</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner />}
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
