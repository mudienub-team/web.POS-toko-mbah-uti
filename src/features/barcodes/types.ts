export interface Barcode {
  barcodeId: string;
  variantId: string;
  barcodeValue: string;
  barcodeSource: string | null;
}

export interface BarcodeOwner {
  barcode: Barcode;
  product: { productId: string; productName: string };
  variant: { variantId: string; variantName: string };
}
