import { NextResponse } from "next/server";
import { CourseRepository } from "@/repositories/course.repository";
import { createCourseSchema } from "@/lib/validators/course.validator";
import { z } from "zod";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const universityId = searchParams.get("universityId");

    if (universityId) {
      if (!z.uuid().safeParse(universityId).success) {
        return NextResponse.json(
          { message: "Invalid universityId query parameter" },
          { status: 400 },
        );
      }

      const courses = await CourseRepository.getByUniversityId(universityId);
      return NextResponse.json(courses);
    }

    const courses = await CourseRepository.get();
    return NextResponse.json(courses);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = createCourseSchema.parse(body);

    const course = await CourseRepository.create(parsedData);

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Something went wrong",
      },
      { status: 400 },
    );
  }
}
