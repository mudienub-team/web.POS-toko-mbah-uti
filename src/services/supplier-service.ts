import type { Product, ProductListData } from "@/features/products/types";
import type {
  SupplierDetail, SupplierListData, SupplierListParams, SupplierPayload,
} from "@/features/suppliers/types";
import api from "@/lib/axios";
import { getProducts } from "@/services/product-service";
import type { ApiResponse } from "@/types/api";

export const getSuppliers = async (params: SupplierListParams) =>
  (await api.get<ApiResponse<SupplierListData>>("/suppliers", { params })).data.data;

export const getSupplier = async (id: string) =>
  (await api.get<ApiResponse<{ supplier: SupplierDetail }>>(`/suppliers/${id}`)).data.data.supplier;

/** Creates a supplier, or replaces an existing one when `id` is given. */
export const saveSupplier = (payload: SupplierPayload, id?: string) =>
  id ? api.put(`/suppliers/${id}`, payload) : api.post("/suppliers", payload);

/** Every product variant as a dropdown option, across all pages. */
export async function getVariantOptions() {
  const products: Product[] = [];
  let page = 1;
  let data: ProductListData;
  do {
    data = await getProducts({ page, limit: 100 });
    products.push(...data.products);
  } while (++page <= data.pagination.totalPages);

  return products.flatMap((product) =>
    product.variants.map((variant) => ({
      value: String(variant.variantId),
      label: `${product.productName} - ${variant.variantName} (${variant.unit})`,
    })),
  );
}
