import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BanIcon, BoxesIcon, PencilIcon, ScanBarcodeIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BrandSelect, CategorySelect } from "@/features/master-data/components/master-select";
import { DeactivateProductDialog } from "@/features/products/components/deactivate-product-dialog";
import { OptionSelect } from "@/features/products/components/form-fields";
import type { Product, ProductListParams } from "@/features/products/types";
import { formatRupiah } from "@/lib/format";
import { getProducts } from "@/services/product-service";

const PAGE_SIZE = 10;
const ALL = "all";
const STATUS_OPTIONS = [
  { value: ALL, label: "Semua status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

export default function ProductsPage() {
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState({ search: "", categoryId: ALL, brandId: ALL, status: ALL, page: 1 });
  const [productToDeactivate, setProductToDeactivate] = useState<Product | null>(null);

  // Debounce typing before hitting the server.
  useEffect(() => {
    const timer = setTimeout(() => {
      const search = keyword.trim();
      setFilters((c) => (c.search === search ? c : { ...c, search, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [keyword]);

  const params = {
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    categoryId: filters.categoryId === ALL ? undefined : filters.categoryId,
    brandId: filters.brandId === ALL ? undefined : filters.brandId,
    status: filters.status === ALL ? undefined : (filters.status as ProductListParams["status"]),
  };
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["products", "list", params],
    queryFn: () => getProducts(params),
    placeholderData: keepPreviousData,
  });
  const totalPages = data?.pagination?.totalPages ?? 1;

  const message = error?.message ?? (isPending ? "Memuat produk..." : !data?.products.length ? "Tidak ada produk yang cocok." : null);

  return (
    <>
      <PageHeader
        title="Produk"
        description="Kelola produk beserta variannya."
        actions={
          <Button nativeButton={false} render={<Link to="new" />}>
            <PlusIcon />
            Tambah Produk
          </Button>
        }
      />

      <div className="grid gap-2 md:grid-cols-[1fr_12rem_12rem_10rem]">
        <InputGroup>
          <InputGroupAddon><SearchIcon /></InputGroupAddon>
          <InputGroupInput aria-label="Cari produk" placeholder="Cari nama produk" value={keyword}
            onChange={(e) => setKeyword(e.target.value)} />
        </InputGroup>
        <CategorySelect includeAll value={filters.categoryId}
          onChange={(categoryId) => setFilters((c) => ({ ...c, categoryId, page: 1 }))} />
        <BrandSelect includeAll value={filters.brandId}
          onChange={(brandId) => setFilters((c) => ({ ...c, brandId, page: 1 }))} />
        <OptionSelect value={filters.status} options={STATUS_OPTIONS} placeholder="Pilih status"
          onChange={(status) => setFilters((c) => ({ ...c, status, page: 1 }))} />
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama produk</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Merek</TableHead>
              <TableHead>Varian dan harga jual</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {message ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  {message}
                  {error && <Button variant="link" onClick={() => refetch()}>Coba lagi</Button>}
                </TableCell>
              </TableRow>
            ) : (
              data!.products.map((product) => (
                <TableRow key={product.productId}>
                  <TableCell className="font-medium">
                    {product.productName}
                    {product.isBatchTracked && (
                      <span className="ml-2 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">Per batch</span>
                    )}
                  </TableCell>
                  <TableCell>{product.category.categoryName}</TableCell>
                  <TableCell>{product.brand.brandName}</TableCell>
                  <TableCell>
                    {product.variants.map((v) => (
                      <div key={v.variantId}>
                        {v.variantName} ({v.unit}): {formatRupiah(Number(v.sellingPrice))}
                      </div>
                    ))}
                  </TableCell>
                  <TableCell>{product.status === "active" ? "Aktif" : "Nonaktif"}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button variant="ghost" size="sm" nativeButton={false} render={<Link to={String(product.productId)} />}>
                      <PencilIcon />
                      Ubah
                    </Button>
                    <Button variant="ghost" size="sm" nativeButton={false}
                      render={<Link to={`${product.productId}/batches`} />}>
                      <BoxesIcon />
                      Batch
                    </Button>
                    <Button variant="ghost" size="sm" nativeButton={false}
                      render={<Link to={`${product.productId}/barcodes`} />}>
                      <ScanBarcodeIcon />
                      Barcode
                    </Button>
                    {product.status === "active" && (
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"
                        onClick={() => setProductToDeactivate(product)}>
                        <BanIcon />
                        Nonaktifkan
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm text-muted-foreground">
          <Button variant="outline" size="sm" disabled={filters.page <= 1}
            onClick={() => setFilters((c) => ({ ...c, page: c.page - 1 }))}>Sebelumnya</Button>
          Halaman {filters.page} dari {totalPages}
          <Button variant="outline" size="sm" disabled={filters.page >= totalPages}
            onClick={() => setFilters((c) => ({ ...c, page: c.page + 1 }))}>Berikutnya</Button>
        </div>
      )}

      {productToDeactivate && (
        <DeactivateProductDialog
          product={productToDeactivate}
          onClose={() => setProductToDeactivate(null)}
          onDeactivated={() => {
            setProductToDeactivate(null);
            // The last active row on a page leaves the list, so step back one page.
            if (filters.status === "active" && filters.page > 1 && data?.products.length === 1) {
              setFilters((c) => ({ ...c, page: c.page - 1 }));
            }
          }}
        />
      )}
    </>
  );
}
