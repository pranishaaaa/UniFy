import { CourseRepository } from "@/repositories/course.repository";
import { NextResponse } from "next/server";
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
        { message: "Invalid university id" },
        { status: 400 },
      );
    }

    const courses = await CourseRepository.getByUniversityId(id);
    return NextResponse.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 },
    );
  }
}
