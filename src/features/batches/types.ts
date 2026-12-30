import type { Pagination } from "@/features/users/types";

// Response shapes follow api-docs.json; decimal values arrive as strings.
export interface Batch {
  batchId: string;
  variantId: string;
  batchNumber: string;
  quantity: string;
  /** YYYY-MM-DD, or null when the batch does not expire. */
  expirationDate: string | null;
  isExpired: boolean;
  status: "active" | "inactive";
}

export interface BatchListData {
  isBatchTracked: boolean;
  stockQuantity: string;
  batches: Batch[];
  pagination: Pagination;
}

export interface BatchPayload {
  batchNumber: string;
  quantity: number;
  expirationDate: string | null;
  reason?: string;
}
