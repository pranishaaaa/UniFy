import { CourseRepository } from "@/repositories/course.repository";
import { NextRequest, NextResponse } from "next/server";
import { createCourseSchema } from "@/lib/validators/course.validator";
import { ZodError } from "zod";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";
import { UniversityRepository } from "@/repositories/university.repository";

export async function GET() {
  try {
    const courses = await CourseRepository.get();
    return NextResponse.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 },
    );
  }
}

export const POST = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, _context, auth) => {
    try {
      const data = await request.json();
      const parsedData = createCourseSchema.parse(data);

      if (auth.role === Role.University) {
        const university = await UniversityRepository.getById(
          parsedData.universityId,
        );

        if (!university) {
          return NextResponse.json(
            { error: "University not found" },
            { status: 404 },
          );
        }

        if (university.userId !== auth.userId) {
          return NextResponse.json({ message: "Forbidden" }, { status: 403 });
        }
      }

      const course = await CourseRepository.create(parsedData);
      return NextResponse.json(course, { status: 201 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { error: "Failed to create course" },
        { status: 500 },
      );
    }
  },
);
