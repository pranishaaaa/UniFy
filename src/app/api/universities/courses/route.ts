import { createCourseSchema } from "@/lib/validators/course.validator";
import { CourseRepository } from "@/repositories/course.repository";
import { NextResponse } from "next/server";

export async function GET() {
  const courses = await CourseRepository.get();
  return NextResponse.json(courses);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = createCourseSchema.parse(body);
    const course = await CourseRepository.create(parsedData);

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
