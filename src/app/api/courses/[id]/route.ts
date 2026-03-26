import { NextResponse } from "next/server";
import { CourseRepository } from "@/repositories/course.repository";
import { updateCourseSchema } from "@/lib/validators/course.validator";
import { z } from "zod";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";
import { NextRequest } from "next/server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid course id" },
        { status: 400 },
      );
    }

    const course = await CourseRepository.getById(id);

    if (!course) {
      return NextResponse.json(
        { message: "Course not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(course);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}

export const PUT = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid course id" },
          { status: 400 },
        );
      }

      const body = await request.json();
      const parsedData = updateCourseSchema.parse(body);

      const existing = await CourseRepository.getByIdWithUniversityOwner(id);
      if (!existing) {
        return NextResponse.json(
          { message: "Course not found" },
          { status: 404 },
        );
      }

      if (
        auth.role === Role.University &&
        existing.university.userId !== auth.userId
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const course = await CourseRepository.update(id, parsedData);

      return NextResponse.json(course);
    } catch (error) {
      return NextResponse.json(
        {
          message:
            error instanceof Error ? error.message : "Something went wrong",
        },
        { status: 400 },
      );
    }
  },
);

export const DELETE = withRoles(
  [Role.University, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid course id" },
          { status: 400 },
        );
      }

      const existing = await CourseRepository.getByIdWithUniversityOwner(id);
      if (!existing) {
        return NextResponse.json(
          { message: "Course not found" },
          { status: 404 },
        );
      }

      if (
        auth.role === Role.University &&
        existing.university.userId !== auth.userId
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const course = await CourseRepository.remove(id);

      return NextResponse.json(course);
    } catch (error) {
      return NextResponse.json(
        {
          message:
            error instanceof Error ? error.message : "Something went wrong",
        },
        { status: 400 },
      );
    }
  },
);
