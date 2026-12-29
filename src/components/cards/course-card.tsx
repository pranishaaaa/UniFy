import Link from "next/link";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import { formatTuitionRange } from "@/lib/utils";

type LightweightCourse = {
  id: string;
  title: string;
  universityId?: string;
  degreeType?: ReadCourseDto["degreeType"];
  durationMonths?: number;
  tuitionMin?: number | string | null;
  tuitionMax?: number | string | null;
  currency?: string | null;
};

type Course = ReadCourseDto | LightweightCourse;

export function CourseCard({ course }: { course: Course }) {
  const tuition = formatTuitionRange(
    course.tuitionMin,
    course.tuitionMax,
    course.currency,
  );

  return (
    <article className="relative flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-primary/40">
      <p className="text-sm font-medium text-primary">
        {course.degreeType ?? "Degree not listed"}
      </p>
      <h3 className="mt-1 line-clamp-2 text-lg font-semibold leading-snug tracking-tight">
        {course.universityId ? (
          <Link
            href={`/universities/${course.universityId}/courses/${course.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40"
          >
            {course.title}
          </Link>
        ) : (
          course.title
        )}
      </h3>

      <dl className="mt-auto grid gap-2 pt-6 text-sm">
        <div className="flex justify-between gap-4 border-t pt-2">
          <dt className="text-muted-foreground">Duration</dt>
          <dd className="font-medium">
            {course.durationMonths
              ? `${course.durationMonths} months`
              : "Not listed"}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t pt-2">
          <dt className="text-muted-foreground">Tuition</dt>
          <dd className="text-right font-medium">
            {tuition ?? "Not published"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
