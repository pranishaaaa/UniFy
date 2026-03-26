"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

type University = {
  id: string;
  name: string;
  location: string;
  description: string | null;
};

type Course = {
  universityId: string;
  degreeType: "Bachelor" | "Master" | "PhD";
  tuitionMin: string | number | null;
  tuitionMax: string | number | null;
};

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

function parseNumber(value: string | number | null): number | null {
  if (value === null) return null;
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

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader
        title="Compare Universities"
        subtitle="Review academic options, tuition ranges, and program breadth side-by-side."
        actions={
          <Button asChild variant="outline">
            <Link href="/universities">Back to Discover</Link>
          </Button>
        }
      />

      {error ? <p className="mb-4 text-sm text-destructive">{error}</p> : null}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading comparison...</p>
      ) : null}

      {!isLoading && selectedIds.length < 2 ? (
        <Card>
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
        <Card>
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
          {comparedUniversities.map((university) => (
            <Card key={university.id}>
              <CardHeader>
                <CardTitle>{university.name}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {university.location}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {university.description}
                </p>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-semibold text-foreground">
                      Programs:
                    </span>{" "}
                    {university.totalCourses}
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">
                      Degree types:
                    </span>{" "}
                    {university.degreeTypes}
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">
                      Min tuition:
                    </span>{" "}
                    {formatTuition(university.minTuition)}
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">
                      Max tuition:
                    </span>{" "}
                    {formatTuition(university.maxTuition)}
                  </p>
                </div>
                <Button asChild className="w-full" variant="secondary">
                  <Link href={`/universities/${university.id}`}>
                    View University
                  </Link>
                </Button>
              </CardContent>
            </Card>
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
