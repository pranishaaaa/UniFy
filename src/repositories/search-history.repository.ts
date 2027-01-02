import type { SearchHistory } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  findReplacedSearches,
  MAX_SEARCHES_PER_STUDENT,
  type Search,
} from "@/lib/search-history";

const newestFirst = [
  { createdAt: "desc" as const },
  { id: "desc" as const },
];

async function getByStudentId(studentId: string): Promise<SearchHistory[]> {
  return prisma.searchHistory.findMany({
    where: { studentId },
    orderBy: newestFirst,
    take: MAX_SEARCHES_PER_STUDENT,
  });
}

/** Stores a search as the newest one, without duplicates and up to the cap. */
async function record(
  studentId: string,
  search: Search & { resultCount: number | null },
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    // One writer at a time per student, or two tabs could both add the search.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`search-history:${studentId}`}, 0))`;

    const stored = await tx.searchHistory.findMany({
      where: { studentId },
      orderBy: newestFirst,
    });
    const replaced = new Set(findReplacedSearches(stored, search, new Date()));
    const overCap = stored
      .filter(({ id }) => !replaced.has(id))
      .slice(MAX_SEARCHES_PER_STUDENT - 1)
      .map(({ id }) => id);

    await tx.searchHistory.deleteMany({
      where: { id: { in: [...replaced, ...overCap] } },
    });
    await tx.searchHistory.create({ data: { studentId, ...search } });
  });
}

async function removeByStudentId(studentId: string): Promise<number> {
  const { count } = await prisma.searchHistory.deleteMany({
    where: { studentId },
  });
  return count;
}

export const SearchHistoryRepository = {
  getByStudentId,
  record,
  removeByStudentId,
};
