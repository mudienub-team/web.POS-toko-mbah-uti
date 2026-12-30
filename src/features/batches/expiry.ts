/** Batches expiring within this many days are flagged. */
export const EXPIRY_WARNING_DAYS = 30;

// Built from parts so a date-only value never shifts with the time zone.
const parseDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

export const formatDate = (value: string) => dateFormat.format(parseDate(value));

export function daysUntil(value: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((parseDate(value).getTime() - today.getTime()) / 86_400_000);
}
