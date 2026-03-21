import { NextResponse } from "next/server";
import { CourseRepository } from "@/repositories/course.repository";
import { updateCourseSchema } from "@/lib/validators/course.validator";
import { z } from "zod";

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

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid course id" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const parsedData = updateCourseSchema.parse(body);

    const existing = await CourseRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Course not found" },
        { status: 404 },
      );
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
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid course id" },
        { status: 400 },
      );
    }

    const existing = await CourseRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Course not found" },
        { status: 404 },
      );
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
}
