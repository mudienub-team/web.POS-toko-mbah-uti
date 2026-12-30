import api from "@/lib/axios";
import type { Barcode, BarcodeOwner } from "@/features/barcodes/types";
import type { ApiResponse } from "@/types/api";

const variantUrl = (productId: string, variantId: string) =>
  `/products/${productId}/variants/${variantId}/barcodes`;

export const getBarcodes = async (productId: string, variantId: string) =>
  (await api.get<ApiResponse<{ barcodes: Barcode[] }>>(variantUrl(productId, variantId))).data.data.barcodes;

export const findBarcodeOwner = async (value: string) =>
  (await api.get<ApiResponse<BarcodeOwner>>(`/products/barcode/${encodeURIComponent(value)}`)).data.data;

export const createBarcode = (productId: string, variantId: string, barcodeValue: string) =>
  api.post(variantUrl(productId, variantId), { barcodeValue });

export const updateBarcode = (
  productId: string, variantId: string, barcodeId: string,
  payload: { barcodeValue: string; reason?: string },
) => api.patch(`${variantUrl(productId, variantId)}/${barcodeId}`, payload);
