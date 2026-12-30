import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { ROLE_HOME } from "@/features/auth/constants";
import NotFoundPage from "@/pages/not-found/not-found-page";
import { renderPlaceholderRoutes } from "./placeholder-routes";

const AdminDashboardPage = lazy(
  () => import("@/pages/dashboard/admin-dashboard-page"),
);

const UsersPage = lazy(() => import("@/pages/users/users-page"));
const ProductsPage = lazy(() => import("@/pages/products/products-page"));
const ProductFormPage = lazy(
  () => import("@/pages/products/product-form-page"),
);

const ProductBatchesPage = lazy(
  () => import("@/pages/batches/product-batches-page"),
);

const ProductBarcodesPage = lazy(
  () => import("@/pages/barcodes/product-barcodes-page"),
);

const SuppliersPage = lazy(() => import("@/pages/suppliers/suppliers-page"));
const SupplierFormPage = lazy(
  () => import("@/pages/suppliers/supplier-form-page"),
);

const MasterDataPage = lazy(
  () => import("@/pages/master-data/master-data-page"),
);

/**
 * Seluruh route role admin (prefix `/adm`). Modul ini di-load lazy dari
 * app-router, jadi hanya diunduh setelah guard role lolos. Path di bawah relatif
 * terhadap prefix.
 */
export default function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to={ROLE_HOME.admin} replace />} />
      <Route path="dashboard" element={<AdminDashboardPage />} />
      <Route path="users" element={<UsersPage />} />
      <Route path="products" element={<ProductsPage />} />
      <Route path="products/new" element={<ProductFormPage />} />
      <Route path="products/:productId" element={<ProductFormPage />} />
      <Route path="products/:productId/batches" element={<ProductBatchesPage />} />
      <Route path="products/:productId/barcodes" element={<ProductBarcodesPage />} />
      <Route path="categories" element={<MasterDataPage key="category" kind="category" />} />
      <Route path="brands" element={<MasterDataPage key="brand" kind="brand" />} />
      <Route path="suppliers" element={<SuppliersPage />} />
      <Route path="suppliers/new" element={<SupplierFormPage />} />
      <Route path="suppliers/:supplierId" element={<SupplierFormPage />} />
      {renderPlaceholderRoutes("admin", ["users", "products", "categories", "brands", "suppliers"])}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
