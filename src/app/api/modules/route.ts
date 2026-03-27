import { ModuleRepository } from "@/repositories/module.repository";
import { NextRequest, NextResponse } from "next/server";
import { createModuleSchema } from "@/lib/validators/module.validator";
import { ZodError } from "zod";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";
import { CourseRepository } from "@/repositories/course.repository";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");
    const modules = courseId
      ? await ModuleRepository.getByCourseId(courseId)
      : await ModuleRepository.get();
    return NextResponse.json(modules);
  } catch (error) {
    console.error("Error fetching modules:", error);
    return NextResponse.json(
      { error: "Failed to fetch modules" },
      { status: 500 },
    );
  }
}

export const POST = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, _context, auth) => {
    try {
      const data = await request.json();
      const parsedData = createModuleSchema.parse(data);

      const course = await CourseRepository.getByIdWithUniversityOwner(
        parsedData.courseId,
      );

      if (!course) {
        return NextResponse.json(
          { error: "Course not found" },
          { status: 404 },
        );
      }

      if (
        auth.role === Role.University &&
        course.university.userId !== auth.userId
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const _module = await ModuleRepository.create(parsedData);
      return NextResponse.json(_module, { status: 201 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { error: "Failed to create module" },
        { status: 500 },
      );
    }
  },
);
