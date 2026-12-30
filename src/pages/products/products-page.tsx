import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PencilIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { OptionSelect } from "@/features/products/components/form-fields";
import { formatRupiah } from "@/lib/format";
import { getProductOptions, getProducts } from "@/services/product-service";

const PAGE_SIZE = 10;
const ALL = "all";

export default function ProductsPage() {
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState({ search: "", categoryId: ALL, brandId: ALL, page: 1 });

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
  };
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["products", "list", params],
    queryFn: () => getProducts(params),
    placeholderData: keepPreviousData,
  });
  const options = useQuery({ queryKey: ["product-options"], queryFn: getProductOptions }).data;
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

      <div className="grid gap-2 md:grid-cols-[1fr_14rem_14rem]">
        <InputGroup>
          <InputGroupAddon><SearchIcon /></InputGroupAddon>
          <InputGroupInput aria-label="Cari produk" placeholder="Cari nama produk" value={keyword}
            onChange={(e) => setKeyword(e.target.value)} />
        </InputGroup>
        <OptionSelect placeholder="Kategori" value={filters.categoryId}
          options={[{ value: ALL, label: "Semua kategori" }, ...(options?.categories ?? [])]}
          onChange={(categoryId) => setFilters((c) => ({ ...c, categoryId, page: 1 }))} />
        <OptionSelect placeholder="Merek" value={filters.brandId}
          options={[{ value: ALL, label: "Semua merek" }, ...(options?.brands ?? [])]}
          onChange={(brandId) => setFilters((c) => ({ ...c, brandId, page: 1 }))} />
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama produk</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Merek</TableHead>
              <TableHead>Varian dan harga jual</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {message ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  {message}
                  {error && <Button variant="link" onClick={() => refetch()}>Coba lagi</Button>}
                </TableCell>
              </TableRow>
            ) : (
              data!.products.map((product) => (
                <TableRow key={product.productId}>
                  <TableCell className="font-medium">{product.productName}</TableCell>
                  <TableCell>{product.category.categoryName}</TableCell>
                  <TableCell>{product.brand.brandName}</TableCell>
                  <TableCell>
                    {product.variants.map((v) => (
                      <div key={v.variantId}>
                        {v.variantName} ({v.unit}): {formatRupiah(Number(v.sellingPrice))}
                      </div>
                    ))}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" nativeButton={false} render={<Link to={String(product.productId)} />}>
                      <PencilIcon />
                      Ubah
                    </Button>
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
    </>
  );
}
