"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRightLeft,
  ChartColumnIncreasing,
  GraduationCap,
  Wallet,
} from "lucide-react";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

type University = ReadUniversityDto;

type Course = ReadCourseDto;

type UniversityComparison = {
  id: string;
  name: string;
  location: string;
  description: string;
  totalCourses: number;
  minTuition: number | null;
  maxTuition: number | null;
  degreeTypes: string;
};

function parseNumber(value: unknown): number | null {
  if (value === null) return null;

  if (typeof value === "object" && value !== null && "toString" in value) {
    const parsedFromObject = Number(String(value));
    return Number.isNaN(parsedFromObject) ? null : parsedFromObject;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function formatTuition(value: number | null): string {
  if (value === null) return "N/A";
  return `$${value.toLocaleString()}`;
}

function CompareUniversitiesContent() {
  const searchParams = useSearchParams();
  const [universities, setUniversities] = useState<University[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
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
    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [universitiesData, coursesData] = await Promise.all([
          apiFetch<University[]>("/api/universities"),
          apiFetch<Course[]>("/api/courses"),
        ]);

        setUniversities(universitiesData);
        setCourses(coursesData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load comparison data",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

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
        const degreeTypes = Array.from(
          new Set(universityCourses.map((course) => course.degreeType)),
        ).join(", ");

        return {
          id: university.id,
          name: university.name,
          location: university.location,
          description: university.description ?? "No description provided.",
          totalCourses: universityCourses.length,
          minTuition: tuitionMins.length > 0 ? Math.min(...tuitionMins) : null,
          maxTuition:
            tuitionMaxes.length > 0 ? Math.max(...tuitionMaxes) : null,
          degreeTypes: degreeTypes || "N/A",
        };
      })
      .filter((value): value is UniversityComparison => value !== null);
  }, [courses, selectedIds, universities]);

  const totalComparedPrograms = useMemo(
    () =>
      comparedUniversities.reduce((sum, item) => sum + item.totalCourses, 0),
    [comparedUniversities],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <motion.section
        className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-primary/10 via-background to-accent/10 p-6 sm:p-8"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-1/4 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative space-y-4">
          <PageHeader
            title="Compare Universities"
            subtitle="Review academic options, tuition ranges, and program breadth side-by-side."
            actions={
              <Button asChild variant="outline">
                <Link href="/universities">Back to Discover</Link>
              </Button>
            }
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">Selected IDs</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {selectedIds.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">Compared</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {comparedUniversities.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">Programs in View</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {totalComparedPrograms}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {error ? <p className="mb-4 text-sm text-destructive">{error}</p> : null}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <motion.div
              key={`compare-loading-${index}`}
              className="h-72 rounded-2xl border border-border bg-muted/60"
              animate={{ opacity: [0.45, 0.8, 0.45] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                delay: index * 0.1,
              }}
            />
          ))}
        </div>
      ) : null}

      {!isLoading && selectedIds.length < 2 ? (
        <Card className="rounded-2xl border border-border/80">
          <CardContent className="py-8">
            <p className="text-sm text-muted-foreground">
              Select at least 2 universities from Discover or Favorites to
              compare.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading &&
      selectedIds.length >= 2 &&
      comparedUniversities.length === 0 ? (
        <Card className="rounded-2xl border border-border/80">
          <CardContent className="py-8">
            <p className="text-sm text-muted-foreground">
              No matching universities were found for the selected comparison
              IDs.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {!isLoading && comparedUniversities.length >= 2 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {comparedUniversities.map((university, idx) => (
            <motion.div
              key={university.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
            >
              <Card className="rounded-2xl border border-border/80 bg-card/95 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="line-clamp-1">
                    {university.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {university.location}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {university.description}
                  </p>
                  <div className="grid grid-cols-1 gap-2 text-sm">
                    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3 py-2">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <ChartColumnIncreasing className="size-4" /> Programs
                      </span>
                      <span className="font-semibold text-foreground">
                        {university.totalCourses}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3 py-2">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <GraduationCap className="size-4" /> Degrees
                      </span>
                      <span className="line-clamp-1 max-w-40 text-right font-semibold text-foreground">
                        {university.degreeTypes}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3 py-2">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Wallet className="size-4" /> Min tuition
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatTuition(university.minTuition)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3 py-2">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <ArrowRightLeft className="size-4" /> Max tuition
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatTuition(university.maxTuition)}
                      </span>
                    </div>
                  </div>
                  <Button asChild className="w-full" variant="secondary">
                    <Link href={`/universities/${university.id}`}>
                      View University
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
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
