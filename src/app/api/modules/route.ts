import { NextResponse } from "next/server";
import { ModuleRepository } from "@/repositories/module.repository";
import { createModuleSchema } from "@/lib/validators/module.validator";
import { z } from "zod";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    if (courseId) {
      if (!z.uuid().safeParse(courseId).success) {
        return NextResponse.json(
          { message: "Invalid courseId query parameter" },
          { status: 400 },
        );
      }

      const modules = await ModuleRepository.getByCourseId(courseId);
      return NextResponse.json(modules);
    }

    const modules = await ModuleRepository.get();
    return NextResponse.json(modules);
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
    const parsedData = createModuleSchema.parse(body);

    const _module = await ModuleRepository.create(parsedData);

    return NextResponse.json(_module, { status: 201 });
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
