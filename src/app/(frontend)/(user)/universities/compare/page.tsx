"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRightLeft,
  ChartColumnIncreasing,
  Crown,
  GraduationCap,
  MapPin,
  Wallet,
} from "lucide-react";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import { formatTuitionRange } from "@/lib/utils";

type UniversityComparison = {
  id: string;
  name: string;
  location: string;
  description: string;
  totalCourses: number;
  minTuition: number | null;
  maxTuition: number | null;
  /** Null when the programs are priced in different currencies. */
  currency: string | null;
  degreeTypes: string[];
};

function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;

  if (typeof value === "object" && value !== null && "toString" in value) {
    const parsedFromObject = Number(String(value));
    return Number.isNaN(parsedFromObject) ? null : parsedFromObject;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function formatTuition(u: UniversityComparison, value: number | null): string {
  if (value === null) return "Not published";
  if (!u.currency) return "Differs by program";
  return formatTuitionRange(value, null, u.currency) ?? "Not published";
}

function CompareUniversitiesContent() {
  const searchParams = useSearchParams();
  const [universities, setUniversities] = useState<ReadUniversityDto[]>([]);
  const [courses, setCourses] = useState<ReadCourseDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedIds = useMemo(() => {
    const value = searchParams.get("ids") ?? "";
    return Array.from(
      new Set(
        value
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    ).slice(0, 3);
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const allUniversities = await apiFetch<ReadUniversityDto[]>(
          "/api/universities",
        );
        const selected = allUniversities.filter((university) =>
          selectedIds.includes(university.id),
        );
        const selectedCourses = await Promise.all(
          selected.map((university) =>
            apiFetch<ReadCourseDto[]>(
              `/api/universities/${university.id}/courses`,
            ),
          ),
        );
        if (cancelled) return;

        setUniversities(selected);
        setCourses(selectedCourses.flat());
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load comparison data",
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [selectedIds]);

  const comparedUniversities = useMemo<UniversityComparison[]>(() => {
    return selectedIds
      .map((selectedId) => {
        const university = universities.find((item) => item.id === selectedId);
        if (!university) return null;

        const universityCourses = courses.filter(
          (course) => course.universityId === university.id,
        );
        const tuitionMins = universityCourses
          .map((course) => parseNumber(course.tuitionMin))
          .filter((value): value is number => value !== null);
        const tuitionMaxes = universityCourses
          .map((course) => parseNumber(course.tuitionMax))
          .filter((value): value is number => value !== null);
        const currencies = new Set(
          universityCourses
            .filter(
              (course) =>
                parseNumber(course.tuitionMin) !== null ||
                parseNumber(course.tuitionMax) !== null,
            )
            .map((course) => course.currency ?? "USD"),
        );
        const degreeTypes = Array.from(
          new Set(universityCourses.map((course) => course.degreeType)),
        );

        return {
          id: university.id,
          name: university.name,
          location: university.location,
          description: university.description ?? "No description provided.",
          totalCourses: universityCourses.length,
          minTuition: tuitionMins.length > 0 ? Math.min(...tuitionMins) : null,
          maxTuition:
            tuitionMaxes.length > 0 ? Math.max(...tuitionMaxes) : null,
          currency: currencies.size === 1 ? [...currencies][0] : null,
          degreeTypes,
        } as UniversityComparison;
      })
      .filter((value): value is UniversityComparison => value !== null);
  }, [courses, selectedIds, universities]);

  const bestValues = useMemo(() => {
    if (comparedUniversities.length < 2) return null;
    const mostPrograms = Math.max(
      ...comparedUniversities.map((u) => u.totalCourses),
    );
    const priced = comparedUniversities.filter((u) => u.minTuition !== null);
    // Amounts in different currencies can't be ranked against each other.
    const sameCurrency =
      priced.length > 1 &&
      priced.every((u) => u.currency && u.currency === priced[0].currency);
    const lowestMin = (sameCurrency ? priced : [])
      .reduce(
        (best, u) =>
          u.minTuition !== null && (best === null || u.minTuition < best)
            ? u.minTuition
            : best,
        null as number | null,
      );
    const mostDegreeTypes = Math.max(
      ...comparedUniversities.map((u) => u.degreeTypes.length),
    );
    return { mostPrograms, lowestMin, mostDegreeTypes };
  }, [comparedUniversities]);

  const comparisonRows: {
    label: string;
    icon: React.ElementType;
    getValue: (u: UniversityComparison) => string;
    isBest?: (u: UniversityComparison) => boolean;
  }[] = useMemo(
    () => [
      {
        label: "Location",
        icon: MapPin,
        getValue: (u) => u.location || "N/A",
      },
      {
        label: "Programs",
        icon: ChartColumnIncreasing,
        getValue: (u) => String(u.totalCourses),
        isBest: (u) => bestValues?.mostPrograms === u.totalCourses,
      },
      {
        label: "Degree Types",
        icon: GraduationCap,
        getValue: (u) =>
          u.degreeTypes.length > 0 ? u.degreeTypes.join(", ") : "N/A",
        isBest: (u) =>
          bestValues?.mostDegreeTypes === u.degreeTypes.length &&
          u.degreeTypes.length > 0,
      },
      {
        label: "Min Tuition",
        icon: Wallet,
        getValue: (u) => formatTuition(u, u.minTuition),
        isBest: (u) =>
          u.minTuition !== null && bestValues?.lowestMin === u.minTuition,
      },
      {
        label: "Max Tuition",
        icon: ArrowRightLeft,
        getValue: (u) => formatTuition(u, u.maxTuition),
      },
    ],
    [bestValues],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <motion.section
        className="relative"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >

        <div className="relative space-y-4">
          <PageHeader
            title="Compare universities"
            subtitle="Review academic options, tuition ranges, and program breadth side-by-side."
            actions={
              <div className="flex items-center gap-2">
                <Button asChild variant="outline">
                  <Link href="/favorites">
                    <ArrowLeft className="size-4" />
                    Back to saved
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/universities">Add more</Link>
                </Button>
              </div>
            }
          />

        </div>
      </motion.section>

      {error ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-4">
          <Skeleton className="h-6 w-48" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={`cmp-skel-${i}`} className="flex gap-4">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
            </div>
          ))}
        </div>
      ) : null}

      {!isLoading && selectedIds.length < 2 ? (
        <EmptyState
          icon={ArrowRightLeft}
          title="Not enough universities selected"
          description="Select at least 2 universities from Discover or Favorites to see a side-by-side comparison."
          action={
            <div className="flex items-center gap-2">
              <Button asChild>
                <Link href="/universities">Explore Universities</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/favorites">View Favorites</Link>
              </Button>
            </div>
          }
        />
      ) : null}

      {!isLoading &&
      selectedIds.length >= 2 &&
      comparedUniversities.length === 0 ? (
        <EmptyState
          icon={ArrowRightLeft}
          title="No matching universities found"
          description="The selected IDs could not be matched to any universities in the catalog."
          action={
            <Button asChild>
              <Link href="/universities">Back to Discover</Link>
            </Button>
          }
        />
      ) : null}

      {!isLoading && comparedUniversities.length >= 2 ? (
        <motion.div
          className="space-y-6"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Comparison table */}
          <motion.div
            variants={fadeInUp}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            <Table className="min-w-160 table-fixed">
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead className="w-36 bg-muted/40 px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Attribute
                  </TableHead>
                  {comparedUniversities.map((uni) => (
                    <TableHead key={uni.id} className="px-4 py-3 whitespace-normal">
                      <Link
                        href={`/universities/${uni.id}`}
                        className="text-sm font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {uni.name}
                      </Link>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparisonRows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <TableRow key={row.label} className="border-border">
                      <TableCell className="bg-muted/20 px-4 py-3">
                        <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Icon className="size-4 shrink-0" />
                          {row.label}
                        </span>
                      </TableCell>
                      {comparedUniversities.map((uni) => {
                        const isBest = row.isBest?.(uni) ?? false;
                        return (
                          <TableCell
                            key={uni.id}
                            className={`px-4 py-3 whitespace-normal text-sm ${isBest ? "bg-primary/5" : ""}`}
                          >
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${isBest ? "text-primary" : "text-foreground"}`}
                            >
                              {row.getValue(uni)}
                              {isBest ? (
                                <Crown className="size-3.5 text-primary" />
                              ) : null}
                            </span>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}

                {/* Description row */}
                <TableRow className="border-border">
                  <TableCell className="bg-muted/20 px-4 py-3 align-top">
                    <span className="text-sm font-medium text-muted-foreground">
                      Description
                    </span>
                  </TableCell>
                  {comparedUniversities.map((uni) => (
                    <TableCell key={uni.id} className="px-4 py-3">
                      <p className="line-clamp-3 text-sm text-muted-foreground whitespace-normal">
                        {uni.description}
                      </p>
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </motion.div>

          {/* Action row */}
          <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
            {comparedUniversities.map((uni) => (
              <Button key={uni.id} asChild variant="outline">
                <Link href={`/universities/${uni.id}`}>View {uni.name}</Link>
              </Button>
            ))}
          </motion.div>
        </motion.div>
      ) : null}
    </div>
  );
}

export default function CompareUniversitiesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-8 text-sm text-muted-foreground">
          Loading comparison...
        </div>
      }
    >
      <CompareUniversitiesContent />
    </Suspense>
  );
}
