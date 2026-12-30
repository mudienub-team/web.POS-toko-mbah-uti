import type { Product, ProductInfo, VariantPayload } from "./types";

export type VariantDraft = Record<keyof VariantPayload, string> & { key: string; variantId?: string };
export type FormValues = ProductInfo & { variants: VariantDraft[] };
/** Keys are "productName", "reason", or "<variantKey>.<field>". */
export type FormErrors = Record<string, string | undefined>;

export const createVariantDraft = (): VariantDraft => ({
  key: crypto.randomUUID(),
  variantName: "", unit: "", unitConversion: "1", purchasePrice: "",
  sellingPrice: "", minimumStock: "0", supplierId: "",
});

export function toFormValues(product?: Product): FormValues {
  if (!product) return { productName: "", categoryId: "", brandId: "", variants: [createVariantDraft()] };
  return {
    productName: product.productName,
    categoryId: product.category.categoryId,
    brandId: product.brand.brandId,
    variants: product.variants.map((v) => ({
      key: v.variantId,
      variantId: v.variantId,
      variantName: v.variantName,
      unit: v.unit,
      unitConversion: String(Number(v.unitConversion)),
      purchasePrice: String(Number(v.purchasePrice)),
      sellingPrice: String(Number(v.sellingPrice)),
      minimumStock: String(Number(v.minimumStock)),
      supplierId: v.primarySupplier?.supplierId ?? "",
    })),
  };
}

export const toPayload = (draft: VariantDraft): VariantPayload => ({
  variantName: draft.variantName.trim(),
  unit: draft.unit.trim(),
  unitConversion: Number(draft.unitConversion),
  purchasePrice: Number(draft.purchasePrice),
  sellingPrice: Number(draft.sellingPrice),
  minimumStock: Number(draft.minimumStock),
  supplierId: draft.supplierId,
});

// `positive` fields must be above zero (API rule); the others may be zero.
const NUMBER_RULES = [
  { field: "unitConversion", label: "Konversi", positive: true, max: 1e9 },
  { field: "purchasePrice", label: "Harga beli", positive: false, max: 1e12 },
  { field: "sellingPrice", label: "Harga jual", positive: true, max: 1e12 },
  { field: "minimumStock", label: "Stok minimum", positive: false, max: 1e9 },
] as const;

export function validateForm(values: FormValues, needsReason: boolean, reason: string): FormErrors {
  const errors: FormErrors = {};
  if (!values.productName.trim()) errors.productName = "Nama produk wajib diisi.";
  if (!values.categoryId) errors.categoryId = "Kategori wajib dipilih.";
  if (!values.brandId) errors.brandId = "Merek wajib dipilih.";
  if (needsReason && !reason.trim()) errors.reason = "Alasan perubahan harga wajib diisi.";

  for (const variant of values.variants) {
    const add = (field: string, message: string) => (errors[`${variant.key}.${field}`] = message);
    if (!variant.variantName.trim()) add("variantName", "Nama varian wajib diisi.");
    if (!variant.unit.trim()) add("unit", "Satuan wajib diisi.");
    if (!variant.supplierId) add("supplierId", "Supplier utama wajib dipilih.");
    for (const { field, label, positive, max } of NUMBER_RULES) {
      const raw = variant[field].trim();
      const value = Number(raw);
      if (!raw) add(field, `${label} wajib diisi.`);
      else if (!Number.isFinite(value)) add(field, `${label} harus berupa angka.`);
      else if (value < 0) add(field, `${label} tidak boleh negatif.`);
      else if (positive && value === 0) add(field, `${label} harus lebih dari 0.`);
      else if (value > max) add(field, `${label} terlalu besar.`);
    }
  }
  return errors;
}
