import { cn } from "@/lib/utils";

const JOINERS = new Set([
  "of",
  "the",
  "and",
  "for",
  "in",
  "at",
  "de",
  "la",
  "le",
  "du",
  "des",
  "für",
]);
// Nearly every name has one of these, so they say nothing on their own.
const GENERIC = new Set([
  "university",
  "universität",
  "université",
  "college",
  "institute",
  "school",
]);

function initials(name: string) {
  const words = name
    .split(/[\s\-–]+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((word) => word && !JOINERS.has(word.toLowerCase()));
  const distinct = words.filter((word) => !GENERIC.has(word.toLowerCase()));
  const source = distinct.length > 0 ? distinct : words;
  if (source.length === 1) {
    return source[0][0].toUpperCase() + source[0].slice(1, 2).toLowerCase();
  }
  return source
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

const TONES = [
  "bg-primary-800 text-primary-200",
  "bg-primary-100 text-primary-800 dark:bg-primary-200 dark:text-primary-950",
  "bg-secondary-800 text-secondary-100 dark:bg-secondary-700",
  "bg-primary-600 text-white",
];

/** Stable mark for a university, so lists stay scannable without photos. */
export function Monogram({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;

  return (
    <span
      aria-hidden
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-lg text-sm font-bold",
        TONES[hash % TONES.length],
        className,
      )}
    >
      {initials(name) || "U"}
    </span>
  );
}
