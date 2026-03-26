import { NextRequest, NextResponse } from "next/server";
import { ApplicationRepository } from "@/repositories/application.repository";
import { updateApplicationSchema } from "@/lib/validators/application.validator";
import { z, ZodError } from "zod";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function forbidIfNoAccess(
  auth: { role: Role; userId: string },
  application: {
    studentId: string;
    course: {
      university: {
        userId: string;
      };
    };
  },
): NextResponse | null {
  if (auth.role === Role.Admin) return null;
  if (auth.role === Role.Student && application.studentId === auth.userId) {
    return null;
  }
  if (
    auth.role === Role.University &&
    application.course.university.userId === auth.userId
  ) {
    return null;
  }

  return NextResponse.json({ message: "Forbidden" }, { status: 403 });
}

/*---------------- GET ---------------- */
export const GET = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    const { id } = await context.params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid application id" },
        { status: 400 },
      );
    }

    try {
      const application =
        await ApplicationRepository.getByIdWithUniversityOwner(id);
      if (!application) {
        return NextResponse.json(
          { error: "Application not found" },
          { status: 404 },
        );
      }

      const forbidden = forbidIfNoAccess(auth, application);
      if (forbidden) return forbidden;

      return NextResponse.json(application, { status: 200 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json(
        { error: "Failed to fetch application" },
        { status: 500 },
      );
    }
  },
);

/*---------------- PUT ---------------- */
export const PUT = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid application id" },
          { status: 400 },
        );
      }

      const data = await request.json();
      const parsedData = updateApplicationSchema.parse(data);
      const existingApplication =
        await ApplicationRepository.getByIdWithUniversityOwner(id);
      if (!existingApplication) {
        return NextResponse.json(
          { error: "Application not found" },
          { status: 404 },
        );
      }

      if (
        auth.role === Role.University &&
        existingApplication.course.university.userId !== auth.userId
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const updatePayload = {
        status: parsedData.status,
        cooldownUntil: parsedData.cooldownUntil,
      };
      const updatedApplication = await ApplicationRepository.update(
        id,
        updatePayload,
      );
      return NextResponse.json(updatedApplication, { status: 200 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json(
        { error: "Failed to update application" },
        { status: 500 },
      );
    }
  },
);

/*---------------- DELETE ---------------- */
export const DELETE = withRoles(
  [Role.Student, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid application id" },
          { status: 400 },
        );
      }

      const existingApplication =
        await ApplicationRepository.getByIdWithUniversityOwner(id);
      if (!existingApplication) {
        return NextResponse.json(
          { error: "Application not found" },
          { status: 404 },
        );
      }

      if (
        auth.role === Role.Student &&
        existingApplication.studentId !== auth.userId
      ) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      await ApplicationRepository.remove(id);
      return NextResponse.json(
        { message: "Application deleted successfully" },
        { status: 200 },
      );
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { error: "Failed to delete application" },
        { status: 500 },
      );
    }
  },
);
