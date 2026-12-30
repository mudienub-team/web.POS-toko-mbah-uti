import api from "@/lib/axios";
import type {
  Brand, Category, Product, ProductInfo, ProductListData, ProductListParams, Supplier, VariantPayload,
} from "@/features/products/types";
import type { ApiResponse } from "@/types/api";

const get = async <T>(url: string, params?: object) =>
  (await api.get<ApiResponse<T>>(url, { params })).data.data;

export const getProducts = (params: ProductListParams) => get<ProductListData>("/products", params);
export const getProduct = async (id: string) =>
  (await get<{ product: Product }>(`/products/${id}`)).product;

export async function getProductOptions() {
  const params = { limit: 100 };
  const [{ categories }, { brands }, { suppliers }] = await Promise.all([
    get<{ categories: Category[] }>("/categories", params),
    get<{ brands: Brand[] }>("/brands", params),
    get<{ suppliers: Supplier[] }>("/suppliers", { ...params, status: "active" }),
  ]);
  return {
    categories: categories.map((c) => ({ value: String(c.categoryId), label: c.categoryName })),
    brands: brands.map((b) => ({ value: String(b.brandId), label: b.brandName })),
    suppliers: suppliers.map((s) => ({ value: String(s.supplierId), label: s.supplierName })),
  };
}

export const createProduct = (payload: ProductInfo & { variants: VariantPayload[] }) =>
  api.post("/products", payload);
export const updateProduct = (id: string, payload: ProductInfo) => api.patch(`/products/${id}`, payload);
export const addVariant = (id: string, payload: VariantPayload) => api.post(`/products/${id}/variants`, payload);
// Selling price is not accepted here: it goes through a price change request.
export const updateVariant = (id: string, variantId: string, payload: Omit<VariantPayload, "sellingPrice">) =>
  api.patch(`/products/${id}/variants/${variantId}`, payload);
export const requestPriceChange = (payload: { variantId: string; sellingPrice: number; reason: string }) =>
  api.post("/price-change-requests", payload);
