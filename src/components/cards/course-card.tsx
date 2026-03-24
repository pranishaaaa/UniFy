import Link from "next/link";
import { GraduationCap, Clock3, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Course = {
  id: string;
  title: string;
  degreeType?: string;
  durationMonths?: number;
  tuitionMin?: number | null;
  tuitionMax?: number | null;
  universityId?: string;
};

export function CourseCard({ course }: { course: Course }) {
  const feeText =
    course.tuitionMin || course.tuitionMax
      ? `$${course.tuitionMin ?? 0} - $${course.tuitionMax ?? course.tuitionMin ?? 0}`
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
            {course.durationMonths ? `${course.durationMonths} months` : "Duration pending"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Wallet className="size-4" />
          <span>{feeText}</span>
        </div>

        {course.universityId ? (
          <Button asChild variant="outline" className="mt-2 w-full">
            <Link href={`/universities/${course.universityId}/courses/${course.id}`}>
              View Course
            </Link>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
