import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { SupplierForm } from "@/features/suppliers/components/supplier-form";
import { getSupplier, getVariantOptions } from "@/services/supplier-service";

export default function SupplierFormPage() {
  const { supplierId } = useParams();
  const navigate = useNavigate();
  const variants = useQuery({ queryKey: ["products", "variant-options"], queryFn: getVariantOptions });
  const supplier = useQuery({
    queryKey: ["suppliers", "detail", supplierId],
    queryFn: () => getSupplier(supplierId!),
    enabled: !!supplierId,
    // The form copies this data once, so never start from a stale cache.
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const error = variants.error ?? supplier.error;
  const isReady = variants.data && (!supplierId || supplier.data);

  return (
    <>
      <PageHeader title={supplierId ? "Ubah Supplier" : "Tambah Supplier"}
        description="Lengkapi data supplier dan produk yang dipasok." />
      {isReady ? (
        <SupplierForm key={supplierId ?? "new"} supplier={supplier.data} variantOptions={variants.data}
          onDone={() => navigate("..", { relative: "path" })} />
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-10 text-center">
          <p className="text-sm text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => { variants.refetch(); if (supplierId) supplier.refetch(); }}>
            Coba lagi
          </Button>
        </div>
      ) : (
        <Spinner className="mx-auto" />
      )}
    </>
  );
}
