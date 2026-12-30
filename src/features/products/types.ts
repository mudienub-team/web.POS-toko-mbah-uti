import type { Pagination } from "@/features/users/types";

// Response shapes follow api-docs.json; decimal values arrive as strings.
type Id = string;
export interface Category { categoryId: Id; categoryName: string }
export interface Brand { brandId: Id; brandName: string }
export interface Supplier { supplierId: Id; supplierName: string }

export interface Variant {
  variantId: Id;
  variantName: string;
  unit: string;
  unitConversion: string;
  purchasePrice: string;
  sellingPrice: string;
  minimumStock: string;
  stockQuantity: string;
  status: string;
  primarySupplier: Supplier | null;
}

export interface Product {
  productId: Id;
  productName: string;
  category: Category;
  brand: Brand;
  status: string;
  isBatchTracked: boolean;
  variants: Variant[];
}

export interface ProductListData { products: Product[]; pagination: Pagination }
export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  brandId?: string;
  status?: "active" | "inactive";
}

export interface ProductInfo { productName: string; categoryId: string; brandId: string }
export interface VariantPayload {
  variantName: string;
  unit: string;
  unitConversion: number;
  purchasePrice: number;
  sellingPrice: number;
  minimumStock: number;
  supplierId: string;
}
