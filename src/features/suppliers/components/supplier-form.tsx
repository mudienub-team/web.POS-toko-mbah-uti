import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { SelectField, TextField, type Option } from "@/features/products/components/form-fields";
import { saveSupplier } from "@/services/supplier-service";
import {
  createProductDraft, toFormValues, toPayload, validateForm,
  type SupplierFields, type SupplierFormErrors,
} from "../form-model";
import type { SupplierDetail } from "../types";

type SupplierFormProps = {
  supplier?: SupplierDetail;
  variantOptions: Option[];
  onDone: () => void;
};

const TEXT_INPUTS = [
  { field: "supplierName", label: "Nama supplier", placeholder: "Contoh: CV Sumber Rejeki", maxLength: 200 },
  { field: "supplierType", label: "Jenis supplier", placeholder: "Contoh: Distributor, Agen", maxLength: 50 },
  { field: "contact", label: "Kontak (nama PIC atau email)", placeholder: "Contoh: Budi Santoso", maxLength: 150 },
  { field: "phone", label: "Nomor telepon", placeholder: "Contoh: 0812-3456-7890", maxLength: 20 },
] as const;

const TEXT_AREAS = [
  { field: "address", label: "Alamat", placeholder: "Alamat lengkap supplier" },
  { field: "deliveryTime", label: "Waktu pengiriman (opsional)", placeholder: "Contoh: 2-3 hari kerja" },
  { field: "returnPolicy", label: "Ketentuan retur (opsional)", placeholder: "Contoh: retur maksimal 7 hari" },
] as const;

export function SupplierForm({ supplier, variantOptions, onDone }: SupplierFormProps) {
  const [values, setValues] = useState(() => toFormValues(supplier));
  const [errors, setErrors] = useState<SupplierFormErrors>({});
  const queryClient = useQueryClient();

  // Keep already supplied variants selectable even if they left the product list.
  const options = [...variantOptions];
  for (const item of supplier?.products ?? []) {
    const value = String(item.variantId);
    if (!options.some((option) => option.value === value)) {
      options.push({ value, label: `${item.productName} - ${item.variantName} (${item.unit})` });
    }
  }

  const { mutate, isPending } = useMutation({
    mutationFn: () => saveSupplier(toPayload(values), supplier?.supplierId),
    onSuccess: async () => {
      // Refresh the table and the primary supplier dropdown in the product form.
      await Promise.all(
        ["suppliers", "product-options", "products"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      );
      toast.success("Supplier berhasil disimpan.");
      onDone();
    },
    onError: (error) => toast.error(error.message),
  });

  const setField = (field: keyof SupplierFields, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const setProduct = (key: string, field: "variantId" | "supplierPrice", value: string) => {
    setValues((current) => ({
      ...current,
      products: current.products.map((p) => (p.key === key ? { ...p, [field]: value } : p)),
    }));
    setErrors((current) => ({ ...current, [`${key}.${field}`]: undefined }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Periksa kembali isian yang ditandai.");
      return;
    }
    mutate();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={isPending} className="flex flex-col gap-4">
        <Card>
          <CardHeader><CardTitle>Informasi supplier</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {TEXT_INPUTS.map(({ field, ...input }) => (
              <TextField key={field} id={field} {...input} value={values[field]} error={errors[field]}
                onChange={(e) => setField(field, e.target.value)} />
            ))}
            {TEXT_AREAS.map(({ field, label, placeholder }) => (
              <div key={field} className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor={field}>{label}</Label>
                <InputGroup>
                  <InputGroupTextarea id={field} placeholder={placeholder} maxLength={500}
                    aria-invalid={!!errors[field]} value={values[field]}
                    onChange={(e) => setField(field, e.target.value)} />
                </InputGroup>
                {errors[field] && <p className="text-xs text-destructive">{errors[field]}</p>}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Produk dipasok dan harga</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-4">
            {values.products.length === 0 && (
              <p className="text-sm text-muted-foreground">Belum ada produk. Tambahkan produk yang dipasok supplier ini.</p>
            )}
            {values.products.map((product) => (
              <div key={product.key} className="grid items-start gap-3 sm:grid-cols-[1fr_14rem_auto]">
                <SelectField id={`${product.key}-variantId`} label="Produk" placeholder="Pilih produk"
                  value={product.variantId} options={options} error={errors[`${product.key}.variantId`]}
                  onChange={(v) => setProduct(product.key, "variantId", v)} />
                <TextField id={`${product.key}-supplierPrice`} label="Harga dari supplier (Rp)" type="number"
                  min={0} step="any" inputMode="decimal" value={product.supplierPrice}
                  error={errors[`${product.key}.supplierPrice`]}
                  onChange={(e) => setProduct(product.key, "supplierPrice", e.target.value)} />
                <Button type="button" variant="ghost" size="icon" className="sm:mt-5.5" aria-label="Hapus produk"
                  onClick={() => setValues((c) => ({ ...c, products: c.products.filter((p) => p.key !== product.key) }))}>
                  <Trash2Icon />
                </Button>
              </div>
            ))}
            {values.products.length < 200 && (
              <Button type="button" variant="outline" className="self-start"
                onClick={() => setValues((c) => ({ ...c, products: [...c.products, createProductDraft()] }))}>
                <PlusIcon />
                Tambah produk dipasok
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onDone}>Batal</Button>
          <Button type="submit">
            {isPending && <Spinner />}
            Simpan supplier
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
