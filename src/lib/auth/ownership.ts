import { NextResponse } from "next/server";
import { Role } from "@/generated/prisma/enums";

export function enforceOwnerOrAdmin(
  actorRole: Role,
  actorUserId: string,
  resourceOwnerUserId: string,
): NextResponse | null {
  if (actorRole === Role.Admin) return null;

  if (actorRole === Role.University && actorUserId === resourceOwnerUserId) {
    return null;
  }

  return NextResponse.json({ message: "Forbidden" }, { status: 403 });
}
