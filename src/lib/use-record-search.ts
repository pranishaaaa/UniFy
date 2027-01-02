"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import {
  recordSearchSchema,
  type RecordSearchDto,
} from "@/lib/validators/search.validator";

/** Long enough that a search counts only once somebody has stopped typing. */
const SETTLE_MS = 1500;

/**
 * Adds a signed-in student's keyword search to their history, which their
 * recommendations are based on. Pass null when there is nothing to record.
 */
export function useRecordSearch(search: Partial<RecordSearchDto> | null) {
  const { user } = useAuth();
  const isStudent = user?.role === "Student";
  const lastRecorded = useRef<string | null>(null);

  const parsed = search ? recordSearchSchema.safeParse(search) : null;
  const body = parsed?.success ? JSON.stringify(parsed.data) : null;

  useEffect(() => {
    if (!isStudent || !body) return;

    const timer = setTimeout(() => {
      if (lastRecorded.current === body) return;
      lastRecorded.current = body;
      // History is a bonus: searching has to work without it.
      apiFetch("/api/search-history", { method: "POST", body }).catch(() => {
        lastRecorded.current = null;
      });
    }, SETTLE_MS);

    return () => clearTimeout(timer);
  }, [isStudent, body]);
}
