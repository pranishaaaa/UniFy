import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";
import { mockCourses } from "@/lib/mock-frontend";

export default async function AdminCourseEditPage({
  params,
}: {
  params: Promise<{ id: string; courseId: string }>;
}) {
  const { id, courseId } = await params;
  const course = mockCourses.find((item) => item.id === courseId && item.universityId === id);
  if (!course) return notFound();

  return (
    <div className="space-y-6">
      <PageHeader title="Edit Course" subtitle={course.title} />

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input defaultValue={course.title} />
          <Input defaultValue={course.degreeType} />
          <Input defaultValue={String(course.durationMonths)} />
          <Input defaultValue={String(course.tuitionMin)} />
        </div>
        <div className="mt-4 flex gap-2">
          <Button>Save</Button>
          <Button variant="outline">Cancel</Button>
        </div>
      </section>

      <div className="flex gap-2">
        <Button asChild variant="outline">
          <Link href={`/dashboard/admin/universities/${id}/courses/${courseId}/modules`}>Modules</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/dashboard/admin/universities/${id}/courses/${courseId}/scholarships`}>
            Scholarships
          </Link>
        </Button>
      </div>
    </div>
  );
}
