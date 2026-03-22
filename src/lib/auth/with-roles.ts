import { NextRequest, NextResponse } from "next/server";
import { Role } from "@/generated/prisma/enums";
import { AuthJwtPayload } from "./auth.types";
import { requireRoles } from "./rbac";

type Context = { params: Promise<Record<string, string>> };

export function withRoles(
  allowedRoles: readonly Role[],
  handler: (
    request: NextRequest,
    context: Context,
    auth: AuthJwtPayload,
  ) => Promise<NextResponse>,
) {
  return async (
    request: NextRequest,
    context: Context,
  ): Promise<NextResponse> => {
    const authResult = requireRoles(request, allowedRoles);
    if (!authResult.ok) return authResult.response;

    return handler(request, context, authResult.user);
  };
}
