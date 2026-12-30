import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PencilIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getSuppliers } from "@/services/supplier-service";

const PAGE_SIZE = 10;
const HEADINGS = ["Nama supplier", "Jenis", "Kontak", "Telepon", "Alamat", "Status"];

export default function SuppliersPage() {
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState({ search: "", page: 1 });

  // Debounce typing before hitting the server.
  useEffect(() => {
    const timer = setTimeout(() => {
      const search = keyword.trim();
      setFilters((c) => (c.search === search ? c : { search, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [keyword]);

  const params = { page: filters.page, limit: PAGE_SIZE, search: filters.search || undefined };
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["suppliers", "list", params],
    queryFn: () => getSuppliers(params),
    placeholderData: keepPreviousData,
  });
  const totalPages = data?.pagination?.totalPages ?? 1;
  const message = error?.message
    ?? (isPending ? "Memuat supplier..." : !data?.suppliers.length ? "Belum ada supplier yang cocok." : null);

  return (
    <>
      <PageHeader
        title="Supplier"
        description="Kelola data supplier dan produk yang dipasok."
        actions={
          <Button nativeButton={false} render={<Link to="new" />}>
            <PlusIcon />
            Tambah Supplier
          </Button>
        }
      />

      <InputGroup>
        <InputGroupAddon><SearchIcon /></InputGroupAddon>
        <InputGroupInput aria-label="Cari supplier" placeholder="Cari nama supplier" maxLength={100}
          value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </InputGroup>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {HEADINGS.map((heading) => <TableHead key={heading}>{heading}</TableHead>)}
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {message ? (
              <TableRow>
                <TableCell colSpan={HEADINGS.length + 1} className="h-24 text-center text-muted-foreground">
                  {message}
                  {error && <Button variant="link" onClick={() => refetch()}>Coba lagi</Button>}
                </TableCell>
              </TableRow>
            ) : (
              data!.suppliers.map((supplier) => (
                <TableRow key={supplier.supplierId}>
                  <TableCell className="font-medium">{supplier.supplierName}</TableCell>
                  <TableCell>{supplier.supplierType}</TableCell>
                  <TableCell>{supplier.contact}</TableCell>
                  <TableCell>{supplier.phone}</TableCell>
                  <TableCell className="max-w-64 truncate" title={supplier.address}>{supplier.address}</TableCell>
                  <TableCell>{supplier.status === "active" ? "Aktif" : "Nonaktif"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" nativeButton={false}
                      render={<Link to={String(supplier.supplierId)} />}>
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
