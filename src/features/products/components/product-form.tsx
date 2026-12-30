import { useRef, useState, type FormEvent } from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { BrandSelect, CategorySelect } from "@/features/master-data/components/master-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { setBatchTracking } from "@/services/batch-service";
import {
  addVariant, createProduct, requestPriceChange, updateProduct, updateVariant,
} from "@/services/product-service";
import {
  createVariantDraft, toFormValues, toPayload, validateForm,
  type FormErrors, type VariantDraft,
} from "../form-model";
import type { Product } from "../types";
import { SelectField, TextField, type Option } from "./form-fields";

type ProductFormProps = {
  product?: Product;
  options: { suppliers: Option[] };
  onDone: () => void;
  /** Called instead of onDone when a new batch-tracked product is ready for its batches. */
  onCreatedWithBatches: (productId: string) => void;
  onRegisterBarcode: (productId: string) => void;
};

const VARIANT_INPUTS = [
  { field: "variantName", label: "Nama varian", placeholder: "Contoh: 1 liter" },
  { field: "unit", label: "Satuan", placeholder: "Contoh: pcs, dus" },
  { field: "unitConversion", label: "Konversi ke satuan dasar", numeric: true },
  { field: "purchasePrice", label: "Harga beli (Rp)", numeric: true },
  { field: "sellingPrice", label: "Harga jual (Rp)", numeric: true },
  { field: "minimumStock", label: "Stok minimum", numeric: true },
] as const;

export function ProductForm({ product, options, onDone, onCreatedWithBatches, onRegisterBarcode }: ProductFormProps) {
  const [initial] = useState(() => toFormValues(product));
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isBatchTracked, setIsBatchTracked] = useState(false);
  const createdProductId = useRef<string | null>(null);
  const createdBatchProductId = useRef<string | null>(null);
  // Steps already accepted by the server, so a retry never creates duplicates.
  const completedSteps = useRef(new Set<string>());
  const queryClient = useQueryClient();

  const initialByKey = new Map(initial.variants.map((v) => [v.key, v]));
  const isPriceChanged = (draft: VariantDraft) => {
    const before = initialByKey.get(draft.key);
    return !!before && Number(before.sellingPrice) !== Number(draft.sellingPrice);
  };
  const needsReason = values.variants.some(isPriceChanged);

  // Keep a variant's current supplier selectable even if it is no longer in the active list.
  const supplierOptions = [...options.suppliers];
  for (const { primarySupplier } of product?.variants ?? []) {
    if (primarySupplier && !supplierOptions.some((o) => o.value === primarySupplier.supplierId)) {
      supplierOptions.push({ value: primarySupplier.supplierId, label: primarySupplier.supplierName });
    }
  }

  const setInfo = (field: "productName" | "categoryId" | "brandId", value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const setVariant = (key: string, field: string, value: string) => {
    setValues((current) => ({
      ...current,
      variants: current.variants.map((v) => (v.key === key ? { ...v, [field]: value } : v)),
    }));
    setErrors((current) => ({ ...current, [`${key}.${field}`]: undefined }));
  };

  const runOnce = async (step: string, action: () => Promise<unknown>) => {
    if (completedSteps.current.has(step)) return;
    await action();
    completedSteps.current.add(step);
  };

  const save = async () => {
    const info = {
      productName: values.productName.trim(),
      categoryId: values.categoryId,
      brandId: values.brandId,
    };
    if (!product) {
      const response = await createProduct({ ...info, variants: values.variants.map(toPayload) });
      createdProductId.current = response.data.data.product.productId;
      if (isBatchTracked) {
        // The product already exists here, so a failure must not lead to a second create.
        try {
          const { productId } = response.data.data.product;
          await setBatchTracking(productId, true);
          createdBatchProductId.current = productId;
        } catch {
          toast.warning("Produk tersimpan, tetapi pengelolaan batch belum aktif. Aktifkan lewat tombol Batch di daftar produk.");
        }
      }
      return;
    }

    const id = product.productId;
    if (
      info.productName !== initial.productName ||
      info.categoryId !== initial.categoryId ||
      info.brandId !== initial.brandId
    ) {
      await updateProduct(id, info);
    }
    for (const draft of values.variants) {
      const { sellingPrice, ...payload } = toPayload(draft);
      const { variantId } = draft;
      if (!variantId) {
        await runOnce(`add:${draft.key}`, () => addVariant(id, { ...payload, sellingPrice }));
        continue;
      }
      const before = toPayload(initialByKey.get(draft.key)!);
      const isChanged = Object.entries(payload).some(([k, v]) => before[k as keyof typeof payload] !== v);
      if (isChanged) await updateVariant(id, variantId, payload);
      if (isPriceChanged(draft)) {
        await runOnce(`price:${variantId}:${sellingPrice}`, () =>
          requestPriceChange({ variantId, sellingPrice, reason: reason.trim() }),
        );
      }
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validateForm(values, needsReason, reason);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Periksa kembali isian yang ditandai.");
      return;
    }

    setIsSaving(true);
    try {
      await save();
      toast.success(
        needsReason
          ? "Produk disimpan. Perubahan harga jual menunggu persetujuan Owner."
          : "Produk berhasil disimpan.",
      );
      const newId = createdProductId.current;
      if (newId) {
        toast.info("Produk baru belum memiliki barcode.", {
          action: { label: "Daftarkan barcode", onClick: () => onRegisterBarcode(newId) },
          duration: 10000,
        });
      }
      if (createdBatchProductId.current) onCreatedWithBatches(createdBatchProductId.current);
      else onDone();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal menyimpan produk.";
      toast.error(product ? `${message} Sebagian perubahan mungkin sudah tersimpan.` : message);
    } finally {
      setIsSaving(false);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={isSaving} className="flex flex-col gap-4">
        <Card>
          <CardHeader><CardTitle>Informasi produk</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <TextField id="productName" label="Nama produk" maxLength={200} value={values.productName}
              error={errors.productName} onChange={(e) => setInfo("productName", e.target.value)} />
            <CategorySelect id="categoryId" value={values.categoryId} error={errors.categoryId}
              onChange={(v) => setInfo("categoryId", v)} />
            <BrandSelect id="brandId" value={values.brandId} error={errors.brandId}
              onChange={(v) => setInfo("brandId", v)} />
            {!product && (
              <div className="flex items-center gap-3 md:col-span-3">
                <Switch id="isBatchTracked" checked={isBatchTracked} disabled={isSaving}
                  onCheckedChange={setIsBatchTracked} />
                <Label htmlFor="isBatchTracked">Kelola stok per batch / lot (dengan tanggal kedaluwarsa)</Label>
              </div>
            )}
          </CardContent>
        </Card>

        {values.variants.map((variant, index) => (
          <Card key={variant.key}>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Varian {index + 1}</CardTitle>
              {!variant.variantId && values.variants.length > 1 && (
                <Button type="button" variant="ghost" size="sm"
                  onClick={() => setValues((c) => ({ ...c, variants: c.variants.filter((v) => v.key !== variant.key) }))}>
                  <Trash2Icon />
                  Hapus
                </Button>
              )}
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {VARIANT_INPUTS.map((input) => (
                <TextField key={input.field} id={`${variant.key}-${input.field}`} label={input.label}
                  {...("numeric" in input
                    ? { type: "number", min: 0, step: "any", inputMode: "decimal" as const }
                    : { placeholder: input.placeholder, maxLength: input.field === "unit" ? 30 : 150 })}
                  value={variant[input.field]} error={errors[`${variant.key}.${input.field}`]}
                  onChange={(e) => setVariant(variant.key, input.field, e.target.value)} />
              ))}
              <SelectField id={`${variant.key}-supplierId`} label="Supplier utama" placeholder="Pilih supplier"
                value={variant.supplierId} options={supplierOptions} error={errors[`${variant.key}.supplierId`]}
                onChange={(v) => setVariant(variant.key, "supplierId", v)} />
            </CardContent>
          </Card>
        ))}

        {values.variants.length < 50 && (
          <Button type="button" variant="outline" className="self-start"
            onClick={() => setValues((c) => ({ ...c, variants: [...c.variants, createVariantDraft()] }))}>
            <PlusIcon />
            Tambah varian
          </Button>
        )}

        {needsReason && (
          <TextField id="reason" label="Alasan perubahan harga jual (perlu persetujuan Owner)" maxLength={500}
            value={reason} error={errors.reason}
            onChange={(e) => {
              setReason(e.target.value);
              setErrors((c) => ({ ...c, reason: undefined }));
            }} />
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onDone}>Batal</Button>
          <Button type="submit">
            {isSaving && <Spinner />}
            Simpan produk
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
