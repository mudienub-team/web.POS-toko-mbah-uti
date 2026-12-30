import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { VariantBarcodes } from "@/features/barcodes/components/variant-barcodes";
import { getProduct } from "@/services/product-service";

export default function ProductBarcodesPage() {
  const { productId } = useParams();
  const { data: product, error, refetch } = useQuery({
    queryKey: ["products", "detail", productId],
    queryFn: () => getProduct(productId!),
  });

  return (
    <>
      <PageHeader
        title="Barcode Produk"
        description={product?.productName ?? "Memuat produk..."}
        actions={
          <Button variant="outline" nativeButton={false} render={<Link to="../.." relative="path" />}>
            <ArrowLeftIcon />
            Daftar produk
          </Button>
        }
      />

      {product ? (
        // Remount per product, so typed values never carry over when following a duplicate link.
        <div key={product.productId} className="flex flex-col gap-4">
          {product.variants.map((variant, index) => (
            <VariantBarcodes key={variant.variantId} productId={String(product.productId)}
              variant={variant} autoFocus={index === 0} />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-10 text-center">
          <p className="text-sm text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => refetch()}>Coba lagi</Button>
        </div>
      ) : (
        <Spinner className="mx-auto" />
      )}
    </>
  );
}
