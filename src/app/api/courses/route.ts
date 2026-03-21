import { CourseRepository } from "@/repositories/course.repository";
import { NextResponse } from "next/server";
import { createCourseSchema } from "@/lib/validators/course.validator";
import { ZodError } from "zod";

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

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const parsedData = createCourseSchema.parse(data);
    const course = await CourseRepository.create(parsedData);
    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to create course" },
      { status: 500 },
    );
  }
}
