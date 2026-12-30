export type ResourceKind = "category" | "brand";

export interface MasterItem {
  id: string;
  name: string;
}

export const RESOURCES = {
  category: { endpoint: "/categories", listKey: "categories", idKey: "categoryId", nameKey: "categoryName", label: "Kategori" },
  brand: { endpoint: "/brands", listKey: "brands", idKey: "brandId", nameKey: "brandName", label: "Merek" },
} as const;

export const NAME_MAX_LENGTH = 100;
