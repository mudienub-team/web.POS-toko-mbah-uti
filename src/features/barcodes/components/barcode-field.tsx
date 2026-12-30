import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { TextField } from "@/features/products/components/form-fields";
import { describeBarcodeError, validateBarcode, type BarcodeFailure } from "../barcode-error";

type BarcodeFieldProps = {
  id: string;
  label: string;
  productId: string;
  variantId: string;
  initialValue?: string;
  autoFocus?: boolean;
  save: (value: string) => Promise<unknown>;
  onSaved: (value: string) => void;
  /** Extra inputs and the action buttons. */
  children: (isPending: boolean) => ReactNode;
};

/**
 * Barcode input for manual typing and keyboard-wedge scanners. A scanner types the
 * characters and then presses Enter, which submits this form.
 */
export function BarcodeField({
  id, label, productId, variantId, initialValue = "", autoFocus, save, onSaved, children,
}: BarcodeFieldProps) {
  const [value, setValue] = useState(initialValue);
  const [failure, setFailure] = useState<BarcodeFailure>();
  const input = useRef<HTMLInputElement>(null);
  // State updates too late to stop a second Enter from a fast scanner.
  const isBusy = useRef(false);

  const fail = (next: BarcodeFailure) => {
    setFailure(next);
    // Select the rejected value, so the next scan replaces it instead of appending.
    input.current?.focus();
    input.current?.select();
  };

  const { mutate, isPending } = useMutation({
    mutationFn: async (barcode: string) => {
      try {
        await save(barcode);
        return null;
      } catch (error) {
        return describeBarcodeError(error, barcode, productId, variantId);
      }
    },
    onSuccess: (result, barcode) => {
      if (result) return fail(result);
      setValue("");
      input.current?.focus();
      onSaved(barcode);
    },
    onSettled: () => { isBusy.current = false; },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isBusy.current) return;
    const barcode = value.trim();
    const invalid = validateBarcode(barcode);
    if (invalid) return fail({ message: invalid });
    isBusy.current = true;
    setFailure(undefined);
    mutate(barcode);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {/* readOnly, not disabled, so the field keeps focus while saving. */}
      <TextField ref={input} id={id} label={label} value={value} readOnly={isPending} autoFocus={autoFocus}
        autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="Scan atau ketik barcode"
        aria-describedby={failure ? `${id}-error` : undefined} aria-invalid={!!failure}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setValue(e.target.value);
          setFailure(undefined);
        }} />
      {failure && (
        <p id={`${id}-error`} role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {failure.message}
          {failure.otherProductId && (
            <>
              {" "}
              <Link className="underline" to={`../${failure.otherProductId}/barcodes`} relative="path">
                Lihat barcode produk tersebut
              </Link>
            </>
          )}
        </p>
      )}
      {isPending && <Spinner />}
      {children(isPending)}
    </form>
  );
}
