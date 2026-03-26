import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { mockCourses } from "@/lib/mock-frontend";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string; courseId: string }>;
}) {
  const { id, courseId } = await params;
  const course = mockCourses.find(
    (item) => item.id === courseId && item.universityId === id,
  );
  if (!course) return notFound();

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader
        title={course.title}
        subtitle={`${course.degreeType} • ${course.durationMonths} months • $${course.tuitionMin} - $${course.tuitionMax}`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
          <h2 className="text-xl font-semibold">Overview</h2>
          <p className="mt-3 text-muted-foreground">
            Program structure, requirements, and admissions timeline are managed
            from this page.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/universities/${id}/courses/${courseId}/modules`}>
                Modules
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link
                href={`/universities/${id}/courses/${courseId}/scholarships`}
              >
                Scholarships
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/universities/${id}/courses/${courseId}/apply`}>
                Start Application
              </Link>
            </Button>
          </div>
        </article>
      </div>
    </div>
  );
}
