import { RESOURCES, type MasterItem, type ResourceKind } from "@/features/master-data/resources";
import type { Pagination } from "@/features/users/types";
import api from "@/lib/axios";
import type { ApiResponse } from "@/types/api";

export async function getMasterItems(kind: ResourceKind, params: { page?: number; limit?: number; search?: string }) {
  const { endpoint, listKey, idKey, nameKey } = RESOURCES[kind];
  const { data } = (await api.get<ApiResponse<Record<string, unknown>>>(endpoint, { params })).data;
  const rows = data[listKey] as Record<string, unknown>[];
  return {
    items: rows.map((row): MasterItem => ({ id: String(row[idKey]), name: String(row[nameKey]) })),
    pagination: data.pagination as Pagination | undefined,
  };
}

/** Fetches every page, so dropdowns never miss a newly added item. */
export async function getAllMasterItems(kind: ResourceKind) {
  const items: MasterItem[] = [];
  let page = 1;
  let totalPages: number;
  do {
    const result = await getMasterItems(kind, { page, limit: 100 });
    items.push(...result.items);
    totalPages = result.pagination?.totalPages ?? 1;
  } while (++page <= totalPages);
  return items;
}

/** Creates a new item, or renames an existing one when `id` is given. */
export function saveMasterItem(kind: ResourceKind, name: string, id?: string) {
  const { endpoint, nameKey } = RESOURCES[kind];
  const payload = { [nameKey]: name };
  return id ? api.patch(`${endpoint}/${id}`, payload) : api.post(endpoint, payload);
}
