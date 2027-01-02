import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { upsertStudentPreferenceSchema } from "@/lib/validators/student-preference.validator";
import { StudentPreferenceRepository } from "@/repositories/student-preference.repository";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export const GET = withRoles(
  [Role.Student],
  async (_request: NextRequest, _context, auth) => {
    try {
      const preference = await StudentPreferenceRepository.getLatestByStudentId(
        auth.userId,
      );

      return NextResponse.json(preference, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch preferences" },
        { status: 500 },
      );
    }
  },
);

export const PUT = withRoles(
  [Role.Student],
  async (request: NextRequest, _context, auth) => {
    try {
      const body = await request.json();
      const parsed = upsertStudentPreferenceSchema.parse(body);

      if (
        typeof parsed.budgetMin === "number" &&
        typeof parsed.budgetMax === "number" &&
        parsed.budgetMin > parsed.budgetMax
      ) {
        return NextResponse.json(
          { message: "budgetMin cannot be greater than budgetMax" },
          { status: 400 },
        );
      }

      const preference =
        await StudentPreferenceRepository.upsertLatestByStudentId(
          auth.userId,
          parsed,
        );

      return NextResponse.json(preference, { status: 200 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to save preferences" },
        { status: 500 },
      );
    }
  },
);
