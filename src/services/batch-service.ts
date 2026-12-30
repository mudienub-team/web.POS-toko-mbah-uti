import api from "@/lib/axios";
import type { BatchListData, BatchPayload } from "@/features/batches/types";
import type { ApiResponse } from "@/types/api";

const batchesUrl = (productId: string, variantId: string) =>
  `/products/${productId}/variants/${variantId}/batches`;

export const getBatches = async (productId: string, variantId: string, params: { page: number; limit: number }) =>
  (await api.get<ApiResponse<BatchListData>>(batchesUrl(productId, variantId), { params })).data.data;

export const createBatch = (productId: string, variantId: string, payload: BatchPayload) =>
  api.post(batchesUrl(productId, variantId), payload);

export const updateBatch = (
  productId: string,
  variantId: string,
  batchId: string,
  payload: Partial<BatchPayload> & { status?: "active" | "inactive" },
) => api.patch(`${batchesUrl(productId, variantId)}/${batchId}`, payload);

export const setBatchTracking = (productId: string, isBatchTracked: boolean, reason?: string) =>
  api.patch(`/products/${productId}/batch-tracking`, { isBatchTracked, reason });
