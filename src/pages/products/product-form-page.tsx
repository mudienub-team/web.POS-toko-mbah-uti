import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ProductForm } from "@/features/products/components/product-form";
import { getProduct, getProductOptions } from "@/services/product-service";

export default function ProductFormPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const options = useQuery({ queryKey: ["product-options"], queryFn: getProductOptions });
  const product = useQuery({
    queryKey: ["products", "detail", productId],
    queryFn: () => getProduct(productId!),
    enabled: !!productId,
    // The form copies this data once, so never start from a stale cache.
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const error = options.error ?? product.error;
  const isReady = options.data && (!productId || product.data);

  return (
    <>
      <PageHeader title={productId ? "Ubah Produk" : "Tambah Produk"} description="Semua kolom wajib diisi." />
      {isReady ? (
        <ProductForm key={productId ?? "new"} product={product.data} options={options.data}
          onRegisterBarcode={(id) => navigate(`/adm/products/${id}/barcodes`)}
          onDone={() => navigate("..", { relative: "path" })}
          onCreatedWithBatches={(id) => navigate(`../${id}/batches`, { relative: "path" })} />
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-10 text-center">
          <p className="text-sm text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => { options.refetch(); if (productId) product.refetch(); }}>
            Coba lagi
          </Button>
        </div>
      ) : (
        <Spinner className="mx-auto" />
      )}
    </>
  );
}
