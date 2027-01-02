import type { DegreeType, SearchMode } from "@/generated/prisma/enums";

/** Searches kept for each student. The oldest ones make way for new ones. */
export const MAX_SEARCHES_PER_STUDENT = 100;

/** Typing on within this time changes the search instead of adding another. */
const REFINEMENT_WINDOW_MS = 30_000;

export type Search = {
  mode: SearchMode;
  query: string | null;
  country: string | null;
  degreeType: DegreeType | null;
  field: string | null;
};

type StoredSearch = Search & { id: string; createdAt: Date };

function normalize(value: string | null) {
  return (value ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * The stored searches a new one replaces: earlier runs of the same search, and
 * the half-typed version ("data sci") from a moment ago.
 */
export function findReplacedSearches(
  stored: StoredSearch[],
  next: Search,
  now: Date,
): string[] {
  const nextQuery = normalize(next.query);

  return stored
    .filter((search) => {
      if (
        search.mode !== next.mode ||
        search.degreeType !== next.degreeType ||
        normalize(search.country) !== normalize(next.country) ||
        normalize(search.field) !== normalize(next.field)
      ) {
        return false;
      }

      const query = normalize(search.query);
      if (query === nextQuery) return true;

      const isRecent =
        now.getTime() - search.createdAt.getTime() < REFINEMENT_WINDOW_MS;
      return isRecent && query !== "" && nextQuery.startsWith(query);
    })
    .map((search) => search.id);
}
