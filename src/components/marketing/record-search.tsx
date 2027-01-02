"use client";

import { useRecordSearch } from "@/lib/use-record-search";
import type { RecordSearchDto } from "@/lib/validators/search.validator";

/** Lets a page rendered on the server add its filters to the search history. */
export function RecordSearch({ search }: { search: Partial<RecordSearchDto> }) {
  useRecordSearch(search);
  return null;
}
