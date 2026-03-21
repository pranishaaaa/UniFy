import { ModuleRepository } from "@/repositories/module.repository";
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
        { message: "Invalid course id" },
        { status: 400 },
      );
    }

    const modules = await ModuleRepository.getByCourseId(id);
    return NextResponse.json(modules);
  } catch (error) {
    console.error("Error fetching modules:", error);
    return NextResponse.json(
      { error: "Failed to fetch modules" },
      { status: 500 },
    );
  }
}
