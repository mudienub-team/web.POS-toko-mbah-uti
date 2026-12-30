import { ApiError } from "@/lib/axios";
import { findBarcodeOwner } from "@/services/barcode-service";

/** Mirrors the API rule: 1-64 printable ASCII characters without spaces. */
export function validateBarcode(value: string) {
  if (!value) return "Barcode wajib diisi.";
  if (value.length > 64) return "Barcode maksimal 64 karakter. Coba scan ulang.";
  if (!/^[!-~]+$/.test(value)) return "Barcode tidak boleh berisi spasi atau karakter khusus non-ASCII.";
}

export interface BarcodeFailure {
  message: string;
  /** Set when the barcode belongs to another product, so the UI can link to it. */
  otherProductId?: string;
}

/** Turns a failed save into a message that says where a duplicate barcode is already used. */
export async function describeBarcodeError(
  error: unknown, value: string, productId: string, variantId: string,
): Promise<BarcodeFailure> {
  if (!(error instanceof ApiError)) return { message: "Gagal menyimpan barcode." };

  if (error.status === 409) {
    try {
      const { product, variant } = await findBarcodeOwner(value);
      if (String(variant.variantId) === String(variantId)) {
        return { message: `Barcode ${value} sudah terdaftar pada varian ini.` };
      }
      const isSameProduct = String(product.productId) === String(productId);
      return {
        message: `Barcode ${value} sudah terdaftar pada produk "${product.productName}", varian "${variant.variantName}".`,
        otherProductId: isSameProduct ? undefined : String(product.productId),
      };
    } catch {
      // The lookup only adds detail; the duplicate itself must still be reported.
      return { message: `Barcode ${value} sudah terdaftar di produk/varian lain.` };
    }
  }

  const body = error.data as { data?: { errors?: { message: string }[] } } | undefined;
  return { message: body?.data?.errors?.[0]?.message ?? error.message };
}
