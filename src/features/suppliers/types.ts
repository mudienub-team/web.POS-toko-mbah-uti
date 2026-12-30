import type { Pagination } from "@/features/users/types";

// Shapes follow api-docs.json; decimal values arrive as strings.
export interface Supplier {
  supplierId: string;
  supplierName: string;
  supplierType: string;
  contact: string;
  phone: string;
  address: string;
  deliveryTime: string | null;
  returnPolicy: string | null;
  status: "active" | "inactive";
}

export interface SuppliedProduct {
  productName: string;
  variantId: string;
  variantName: string;
  unit: string;
  supplierPrice: string;
}

export type SupplierDetail = Supplier & { products: SuppliedProduct[] };
export interface SupplierListData { suppliers: Supplier[]; pagination: Pagination }
export interface SupplierListParams { page?: number; limit?: number; search?: string }

export interface SupplierPayload {
  supplierName: string;
  supplierType: string;
  contact: string;
  phone: string;
  address: string;
  deliveryTime: string | null;
  returnPolicy: string | null;
  products: { variantId: string; supplierPrice: number }[];
}
