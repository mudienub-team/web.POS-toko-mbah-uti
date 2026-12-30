import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHeader } from "@/components/molecules/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { BatchTrackingToggle } from "@/features/batches/components/batch-tracking-toggle";
import { VariantBatches } from "@/features/batches/components/variant-batches";
import { getProduct } from "@/services/product-service";

export default function ProductBatchesPage() {
  const { productId } = useParams();
  const { data: product, error, refetch } = useQuery({
    queryKey: ["products", "detail", productId],
    queryFn: () => getProduct(productId!),
  });

  return (
    <>
      <PageHeader
        title="Batch dan Kedaluwarsa"
        description={product?.productName ?? "Memuat produk..."}
        actions={
          <Button variant="outline" nativeButton={false} render={<Link to="../.." relative="path" />}>
            <ArrowLeftIcon />
            Daftar produk
          </Button>
        }
      />

      {product ? (
        <>
          <BatchTrackingToggle product={product} />
          {product.isBatchTracked &&
            product.variants.map((variant) => (
              <VariantBatches key={variant.variantId} productId={product.productId} variant={variant} />
            ))}
        </>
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
