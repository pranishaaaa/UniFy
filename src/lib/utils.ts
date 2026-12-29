import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Some imported records carry a literal "null" region, e.g. "null, Germany". */
export function formatLocation(location?: string | null) {
  const parts = (location ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part && part !== "null");
  return parts.join(", ") || "Location not listed";
}

export function formatTuitionRange(
  min: number | string | null | undefined,
  max: number | string | null | undefined,
  currency?: string | null,
) {
  const toNumber = (value: typeof min) =>
    value === null || value === undefined || value === "" || isNaN(Number(value))
      ? null
      : Number(value);
  const low = toNumber(min);
  const high = toNumber(max);
  if (low === null && high === null) return null;

  const format = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(value);

  if (low !== null && high !== null && low !== high) {
    return `${format(low)} to ${format(high)}`;
  }
  return format((low ?? high)!);
}
