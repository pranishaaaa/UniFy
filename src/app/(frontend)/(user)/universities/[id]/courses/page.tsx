import { notFound } from "next/navigation";
import { CourseCard } from "@/components/cards/course-card";
import { PageHeader } from "@/components/shared/page-header";
import { mockCourses, mockUniversities } from "@/lib/mock-frontend";

export default async function UniversityCoursesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const university = mockUniversities.find((u) => u.id === id);
  if (!university) return notFound();

  const courses = mockCourses.filter((course) => course.universityId === id);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader title={`${university.name} Courses`} subtitle="Compare duration, degree type, and tuition ranges." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
