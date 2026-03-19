import { updateCourseSchema } from "@/lib/validators/course.validator";
import { CourseRepository } from "@/repositories/course.repository";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    id: string;
    courseId: string;
  }>;
};

/* ---------------- GET ---------------- */
export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { courseId } = await params;
    const course = await CourseRepository.getById(courseId);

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

/* ---------------- PUT ---------------- */
export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const { courseId } = await params;

    const body = await request.json();
    const parsedData = updateCourseSchema.parse(body);

    const existing = await CourseRepository.getById(courseId);
    if (!existing) {
      return NextResponse.json(
        { message: "Course not found" },
        { status: 404 },
      );
    }
    const updatePayload = {
      title: parsedData.title,
      totalCredits: parsedData.totalCredits,
      code: parsedData.code,
      degreeType: parsedData.degreeType,
      durationMonths: parsedData.durationMonths,
      tuitionMin: parsedData.tuitionMin,
      tuitionMax: parsedData.tuitionMax,
      currency: parsedData.currency,
    };

    const course = await CourseRepository.update(courseId, updatePayload);

    return NextResponse.json(course);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}

/* ---------------- DELETE ---------------- */
export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { courseId } = await params;   
    const existing = await CourseRepository.getById(courseId);
    if (!existing) {
      return NextResponse.json(
        { message: "Course not found" },
        { status: 404 },
      );
    }

    const course = await CourseRepository.remove(courseId);

    return NextResponse.json(course);   
    } catch (error) {
        return NextResponse.json(
    { message: "Something went wrong" },
    { status: 500 },
  );
}
}
