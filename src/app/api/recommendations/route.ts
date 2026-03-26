import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { fastApiRequest } from "@/lib/fastapi";
import { NextRequest, NextResponse } from "next/server";
import { z, ZodError } from "zod";

const recommendationRequestSchema = z.object({
  studentId: z.uuid().optional(),
  topN: z.number().int().min(1).max(50).optional(),
});

export const POST = withRoles(
  [Role.Student, Role.Admin],
  async (request: NextRequest, _context, auth) => {
    try {
      const body = await request.json();
      const parsed = recommendationRequestSchema.parse(body);

      const payload = {
        studentId: auth.role === Role.Student ? auth.userId : parsed.studentId,
        topN: parsed.topN ?? 10,
      };

      if (!payload.studentId) {
        return NextResponse.json(
          { message: "studentId is required" },
          { status: 400 },
        );
      }

      const result = await fastApiRequest<unknown>({
        path: "/api/recommendations",
        method: "POST",
        body: payload,
      });

      return NextResponse.json(result, { status: 200 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      if (error instanceof Error) {
        return NextResponse.json({ message: error.message }, { status: 502 });
      }

      return NextResponse.json(
        { message: "Failed to fetch recommendations" },
        { status: 500 },
      );
    }
  },
);
