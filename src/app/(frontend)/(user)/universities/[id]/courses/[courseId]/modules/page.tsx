"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  BookOpen,
  ArrowLeft,
  Layers,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { apiFetch } from "@/lib/api";
import {
  fadeInUp,
  fadeInLeft,
  staggerContainer,
  cardHover,
} from "@/lib/motion";

type Module = {
  id: string;
  courseId: string;
  title: string;
  code: string;
  description?: string | null;
  credits: number;
  semester: number;
};

function ModulesSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-5 w-32" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 2 }).map((_, j) => (
              <Skeleton key={j} className="h-32 rounded-2xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const semesterColors = [
  "from-blue-500 to-cyan-500",
  "from-violet-500 to-purple-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-indigo-500 to-blue-500",
];

export default function CourseModulesPage() {
  const params = useParams<{ id: string; courseId: string }>();
  const router = useRouter();
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!params?.courseId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch(`/api/modules?courseId=${params.courseId}`);
        if (!cancelled) setModules(data);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params?.courseId]);

  // Group modules by semester
  const semesters = modules.reduce<Record<number, Module[]>>((acc, mod) => {
    (acc[mod.semester] ??= []).push(mod);
    return acc;
  }, {});
  const sortedSemesters = Object.keys(semesters)
    .map(Number)
    .sort((a, b) => a - b);

  const totalCredits = modules.reduce((sum, m) => sum + m.credits, 0);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Back */}
      <motion.div variants={fadeInLeft} initial="hidden" animate="visible">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 gap-1.5 text-muted-foreground"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back to Course
        </Button>
      </motion.div>

      <PageHeader
        title="Course Modules"
        subtitle="View semester structure and module outcomes."
        badge={
          !loading && modules.length > 0 ? (
            <Badge variant="secondary" className="gap-1">
              <Layers className="size-3" />
              {modules.length} Modules &middot; {totalCredits} Credits
            </Badge>
          ) : undefined
        }
      />

      {loading ? (
        <ModulesSkeleton />
      ) : error || modules.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={error ? "Failed to load" : "No modules yet"}
          description={
            error
              ? "Something went wrong while fetching modules."
              : "No modules have been added to this course yet."
          }
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {sortedSemesters.map((semNum) => {
            const semModules = semesters[semNum];
            const colorIdx = (semNum - 1) % semesterColors.length;
            const gradient = semesterColors[colorIdx];
            const semCredits = semModules.reduce((s, m) => s + m.credits, 0);

            return (
              <motion.div key={semNum} variants={fadeInUp}>
                <div className="mb-4 flex items-center gap-3">
                  <div
                    className={`flex size-9 items-center justify-center rounded-xl bg-linear-to-br ${gradient} text-sm font-bold text-white`}
                  >
                    {semNum}
                  </div>
                  <div>
                    <h2 className="font-sora text-lg font-semibold">
                      Semester {semNum}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {semModules.length} module
                      {semModules.length !== 1 ? "s" : ""} &middot; {semCredits}{" "}
                      credits
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {semModules.map((mod) => (
                    <motion.div key={mod.id} variants={fadeInUp}>
                      <motion.div
                        variants={cardHover}
                        initial="rest"
                        whileHover="hover"
                        whileTap="tap"
                      >
                        <Link
                          href={`/universities/${params?.id}/courses/${params?.courseId}/modules/${mod.id}`}
                        >
                          <Card className="group relative cursor-pointer overflow-hidden border-border/50 bg-card/80 backdrop-blur-sm transition-colors hover:border-primary/30">
                            <CardContent className="p-5">
                              <div className="mb-3 flex items-center justify-between">
                                <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-mono text-muted-foreground">
                                  {mod.code}
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {mod.credits} cr
                                </Badge>
                              </div>
                              <h3 className="line-clamp-2 font-semibold text-foreground">
                                {mod.title}
                              </h3>
                              {mod.description && (
                                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                  {mod.description}
                                </p>
                              )}
                              <div className="mt-3 flex items-center text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                                View details
                                <ChevronRight className="ml-0.5 size-3.5" />
                              </div>
                            </CardContent>
                            <div
                              className={`absolute bottom-0 left-0 h-0.5 w-full bg-linear-to-r ${gradient} opacity-0 transition-opacity group-hover:opacity-100`}
                            />
                          </Card>
                        </Link>
                      </motion.div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
