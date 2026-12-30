import { daysUntil, EXPIRY_WARNING_DAYS, formatDate } from "../expiry";
import type { Batch } from "../types";

export function ExpiryStatus({ batch }: { batch: Batch }) {
  if (!batch.expirationDate) return <span className="text-muted-foreground">Tidak kedaluwarsa</span>;

  const days = daysUntil(batch.expirationDate);
  // The server decides what is expired; the warning window is a display aid.
  const note = batch.isExpired
    ? { text: "Kedaluwarsa", className: "bg-destructive/10 text-destructive" }
    : days <= EXPIRY_WARNING_DAYS
      ? {
          text: days <= 0 ? "Hari ini" : `${days} hari lagi`,
          className: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
        }
      : null;

  return (
    <span className="inline-flex items-center gap-2">
      {formatDate(batch.expirationDate)}
      {note && <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${note.className}`}>{note.text}</span>}
    </span>
  );
}
