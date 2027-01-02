import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { aiErrorResponse, fastApiRequest } from "@/lib/fastapi";
import { readJson } from "@/lib/utils";
import {
  recommendationRequestSchema,
  recommendationsResponseSchema,
} from "@/lib/validators/recommendation.validator";
import { NextRequest, NextResponse } from "next/server";

export const POST = withRoles(
  [Role.Student, Role.Admin],
  async (request: NextRequest, _context, auth) => {
    const parsed = recommendationRequestSchema.safeParse(
      await readJson(request),
    );
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 },
      );
    }

    const { topN, filters } = parsed.data;
    const studentId =
      auth.role === Role.Student ? auth.userId : parsed.data.studentId;

    if (!studentId) {
      return NextResponse.json(
        { message: "studentId is required" },
        { status: 400 },
      );
    }

    try {
      const result = await fastApiRequest({
        path: "/api/recommendations",
        method: "POST",
        body: { studentId, topN, filters },
        responseSchema: recommendationsResponseSchema,
      });

      return NextResponse.json(result, { status: 200 });
    } catch (error) {
      return aiErrorResponse(error, {
        notFound: "Student not found",
        unavailable: "Recommendations are unavailable right now.",
      });
    }
  },
);
