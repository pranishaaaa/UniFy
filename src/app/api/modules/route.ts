import { ModuleRepository } from "@/repositories/module.repository";
import { NextResponse } from "next/server";
import { createModuleSchema } from "@/lib/validators/module.validator";
import { ZodError } from "zod";

export async function GET() {
  try {
    const modules = await ModuleRepository.get();
    return NextResponse.json(modules);
  } catch (error) {
    console.error("Error fetching modules:", error);
    return NextResponse.json(
      { error: "Failed to fetch modules" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const parsedData = createModuleSchema.parse(data);
    const _module = await ModuleRepository.create(parsedData);
    return NextResponse.json(_module, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to create module" },
      { status: 500 },
    );
  }
}
