import { NextResponse } from "next/server";
import { ModuleRepository } from "@/repositories/module.repository";
import { updateModuleSchema } from "@/lib/validators/module.validator";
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
        { message: "Invalid module id" },
        { status: 400 },
      );
    }

    const _module = await ModuleRepository.getById(id);

    if (!_module) {
      return NextResponse.json(
        { message: "Module not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(_module);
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
        { message: "Invalid module id" },
        { status: 400 },
      );
    }
    const body = await request.json();
    const parsedData = updateModuleSchema.parse(body);

    const existing = await ModuleRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Module not found" },
        { status: 404 },
      );
    }

    const _module = await ModuleRepository.update(id, parsedData);

    return NextResponse.json(_module);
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
        { message: "Invalid module id" },
        { status: 400 },
      );
    }

    const existing = await ModuleRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "Module not found" },
        { status: 404 },
      );
    }

    const _module = await ModuleRepository.remove(id);

    return NextResponse.json(_module);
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
