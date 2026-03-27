"use client";

import Link from "next/link";
import { GraduationCap, Clock3, Wallet } from "lucide-react";
import { motion } from "motion/react";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cardHover } from "@/lib/motion";

type LightweightCourse = {
  id: string;
  title: string;
  universityId?: string;
  degreeType?: ReadCourseDto["degreeType"];
  durationMonths?: number;
  tuitionMin?: number | string | null;
  tuitionMax?: number | string | null;
};

type Course = ReadCourseDto | LightweightCourse;

const degreeColors: Record<string, string> = {
  Bachelor: "bg-primary/10 text-primary",
  Master: "bg-accent/15 text-accent",
  PhD: "bg-warning/15 text-warning",
};

export function CourseCard({ course }: { course: Course }) {
  const normalizedMin =
    course.tuitionMin === null || course.tuitionMin === undefined
      ? null
      : Number(course.tuitionMin);
  const normalizedMax =
    course.tuitionMax === null || course.tuitionMax === undefined
      ? null
      : Number(course.tuitionMax);

  const minFee =
    normalizedMin !== null && !Number.isNaN(normalizedMin)
      ? normalizedMin
      : null;
  const maxFee =
    normalizedMax !== null && !Number.isNaN(normalizedMax)
      ? normalizedMax
      : null;

  const feeText =
    minFee !== null || maxFee !== null
      ? `$${(minFee ?? 0).toLocaleString()} - $${(maxFee ?? minFee ?? 0).toLocaleString()}`
      : "Fee not published";

  const degreeType = course.degreeType ?? "";
  const degreeColorClass =
    Object.entries(degreeColors).find(([key]) =>
      degreeType.toLowerCase().includes(key.toLowerCase()),
    )?.[1] ?? "bg-secondary/50 text-muted-foreground";

  return (
    <motion.div
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      whileTap={{ scale: 0.99 }}
    >
      <Card className="group overflow-hidden rounded-2xl border border-border/60 bg-card/90 shadow-sm backdrop-blur-sm transition-colors">
        {/* Accent strip */}
        <div className="h-1 w-full bg-linear-to-r from-primary/80 via-accent/60 to-transparent" />

        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-2 text-lg leading-snug">
              {course.title}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex flex-wrap gap-2">
            {degreeType ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${degreeColorClass}`}
              >
                <GraduationCap className="size-3" />
                {degreeType}
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <GraduationCap className="size-4 text-primary/60" />
                <span>Degree details pending</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Clock3 className="size-4 text-primary/60" />
            <span>
              {course.durationMonths
                ? `${course.durationMonths} months`
                : "Duration pending"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Wallet className="size-4 text-primary/60" />
            <span>{feeText}</span>
          </div>

          {course.universityId ? (
            <Button
              asChild
              variant="outline"
              className="mt-2 w-full border-border/60"
            >
              <Link
                href={`/universities/${course.universityId}/courses/${course.id}`}
              >
                View Course
              </Link>
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </motion.div>
  );
}
