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

/** The parsed body of a request, or undefined when it isn't valid JSON. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export function formatDuration(months: number | null | undefined) {
  if (!months) return null;
  return `${months} ${months === 1 ? "month" : "months"}`;
}

/** Tuition is stored per academic year, so the text says so. */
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
    return `${format(low)} to ${format(high)} per year`;
  }
  return `${format((low ?? high)!)} per year`;
}
