import api from "@/lib/axios";
import type { Pagination } from "@/features/users/types";
import type {
  Product, ProductInfo, ProductListData, ProductListParams, Supplier, VariantPayload,
} from "@/features/products/types";
import type { ApiResponse } from "@/types/api";

const get = async <T>(url: string, params?: object) =>
  (await api.get<ApiResponse<T>>(url, { params })).data.data;

export const getProducts = (params: ProductListParams) => get<ProductListData>("/products", params);
export const getProduct = async (id: string) =>
  (await get<{ product: Product }>(`/products/${id}`)).product;

export async function getProductOptions() {
  // Fetch every page, so a newly added supplier is never left out of the dropdown.
  const suppliers: Supplier[] = [];
  let page = 1;
  let totalPages: number;
  do {
    const data = await get<{ suppliers: Supplier[]; pagination: Pagination }>(
      "/suppliers", { page, limit: 100, status: "active" },
    );
    suppliers.push(...data.suppliers);
    totalPages = data.pagination?.totalPages ?? 1;
  } while (++page <= totalPages);

  return {
    suppliers: suppliers.map((s) => ({ value: String(s.supplierId), label: s.supplierName })),
  };
}

export const createProduct = (payload: ProductInfo & { variants: VariantPayload[] }) =>
  api.post<ApiResponse<{ product: Product }>>("/products", payload);
export const updateProduct = (id: string, payload: ProductInfo) => api.patch(`/products/${id}`, payload);
export const addVariant = (id: string, payload: VariantPayload) => api.post(`/products/${id}/variants`, payload);
export const deactivateProduct = (id: string) =>
  api.patch(`/products/${id}/status`, { status: "inactive" });
// Selling price is not accepted here: it goes through a price change request.
export const updateVariant = (id: string, variantId: string, payload: Omit<VariantPayload, "sellingPrice">) =>
  api.patch(`/products/${id}/variants/${variantId}`, payload);
export const requestPriceChange = (payload: { variantId: string; sellingPrice: number; reason: string }) =>
  api.post("/price-change-requests", payload);
