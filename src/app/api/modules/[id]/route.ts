import { NextResponse } from "next/server";
import { ModuleRepository } from "@/repositories/module.repository";
import { updateModuleSchema } from "@/lib/validators/module.validator";
import { z } from "zod";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";
import { NextRequest } from "next/server";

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

export const PUT = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;
      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid module id" },
          { status: 400 },
        );
      }
      const body = await request.json();
      const parsedData = updateModuleSchema.parse(body);

      const existing = await ModuleRepository.getByIdWithUniversityOwner(id);
      if (!existing) {
        return NextResponse.json(
          { message: "Module not found" },
          { status: 404 },
        );
      }

      if (
        auth.role === Role.University &&
        existing.course.university.userId !== auth.userId
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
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
  },
);

export const DELETE = withRoles(
  [Role.University, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;
      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid module id" },
          { status: 400 },
        );
      }

      const existing = await ModuleRepository.getByIdWithUniversityOwner(id);
      if (!existing) {
        return NextResponse.json(
          { message: "Module not found" },
          { status: 404 },
        );
      }

      if (
        auth.role === Role.University &&
        existing.course.university.userId !== auth.userId
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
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
  },
);
