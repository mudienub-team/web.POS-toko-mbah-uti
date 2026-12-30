import type { SupplierDetail, SupplierPayload } from "./types";

export type ProductDraft = { key: string; variantId: string; supplierPrice: string };
export type SupplierFields = Record<
  "supplierName" | "supplierType" | "contact" | "phone" | "address" | "deliveryTime" | "returnPolicy",
  string
>;
export type SupplierFormValues = SupplierFields & { products: ProductDraft[] };
/** Keys are a field name, or "<productKey>.<field>". */
export type SupplierFormErrors = Record<string, string | undefined>;

const PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{5,19}$/;

const REQUIRED_FIELDS = [
  ["supplierName", "Nama supplier"],
  ["supplierType", "Jenis supplier"],
  ["contact", "Kontak"],
  ["phone", "Nomor telepon"],
  ["address", "Alamat"],
] as const;

export const createProductDraft = (): ProductDraft => ({
  key: crypto.randomUUID(), variantId: "", supplierPrice: "",
});

export const toFormValues = (supplier?: SupplierDetail): SupplierFormValues => ({
  supplierName: supplier?.supplierName ?? "",
  supplierType: supplier?.supplierType ?? "",
  contact: supplier?.contact ?? "",
  phone: supplier?.phone ?? "",
  address: supplier?.address ?? "",
  deliveryTime: supplier?.deliveryTime ?? "",
  returnPolicy: supplier?.returnPolicy ?? "",
  products: (supplier?.products ?? []).map((product) => ({
    key: String(product.variantId),
    variantId: String(product.variantId),
    supplierPrice: String(Number(product.supplierPrice)),
  })),
});

export const toPayload = (values: SupplierFormValues): SupplierPayload => ({
  supplierName: values.supplierName.trim(),
  supplierType: values.supplierType.trim(),
  contact: values.contact.trim(),
  phone: values.phone.trim(),
  address: values.address.trim(),
  deliveryTime: values.deliveryTime.trim() || null,
  returnPolicy: values.returnPolicy.trim() || null,
  products: values.products.map((product) => ({
    variantId: product.variantId,
    supplierPrice: Number(product.supplierPrice),
  })),
});

export function validateForm(values: SupplierFormValues): SupplierFormErrors {
  const errors: SupplierFormErrors = {};
  for (const [field, label] of REQUIRED_FIELDS) {
    if (!values[field].trim()) errors[field] = `${label} wajib diisi.`;
  }
  if (!errors.phone && !PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = "Nomor telepon tidak valid. Contoh: 0812-3456-7890.";
  }

  const usedVariants = new Set<string>();
  for (const { key, variantId, supplierPrice } of values.products) {
    if (!variantId) errors[`${key}.variantId`] = "Produk wajib dipilih.";
    else if (usedVariants.has(variantId)) errors[`${key}.variantId`] = "Produk sudah ada di daftar.";
    usedVariants.add(variantId);

    const price = Number(supplierPrice);
    if (!supplierPrice.trim()) errors[`${key}.supplierPrice`] = "Harga wajib diisi.";
    else if (!(price >= 0 && price <= 1e12)) errors[`${key}.supplierPrice`] = "Harga harus 0 sampai 1 triliun.";
  }
  return errors;
}
