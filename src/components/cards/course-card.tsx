import Link from "next/link";
import { GraduationCap, Clock3, Wallet } from "lucide-react";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
      ? `$${minFee ?? 0} - $${maxFee ?? minFee ?? 0}`
      : "Fee not published";

  return (
    <Card className="group rounded-2xl border border-border shadow-sm transition-all hover:shadow-md">
      <CardHeader>
        <CardTitle className="text-lg">{course.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <GraduationCap className="size-4" />
          <span>{course.degreeType || "Degree details pending"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock3 className="size-4" />
          <span>
            {course.durationMonths
              ? `${course.durationMonths} months`
              : "Duration pending"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Wallet className="size-4" />
          <span>{feeText}</span>
        </div>

        {course.universityId ? (
          <Button asChild variant="outline" className="mt-2 w-full">
            <Link
              href={`/universities/${course.universityId}/courses/${course.id}`}
            >
              View Course
            </Link>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
