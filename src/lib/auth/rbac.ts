import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { Role } from "@/generated/prisma/enums";
import { AUTH_COOKIE_NAME, AuthJwtPayload } from "./auth.types";
import { getRequiredEnv } from "@/lib/env";

type AuthOk = { ok: true; user: AuthJwtPayload };
type AuthFail = { ok: false; response: NextResponse };
type AuthResult = AuthOk | AuthFail;

function getJwtSecret(): string {
  return getRequiredEnv("JWT_SECRET");
}

export function getAuthUser(request: NextRequest): AuthResult {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
    };
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthJwtPayload;

    if (!decoded.userId || !decoded.role) {
      return {
        ok: false,
        response: NextResponse.json(
          { message: "Invalid token payload" },
          { status: 401 },
        ),
      };
    }

    return { ok: true, user: decoded };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { message: "Invalid or expired token" },
        { status: 401 },
      ),
    };
  }
}

export function requireRoles(
  request: NextRequest,
  allowedRoles: readonly Role[],
): AuthResult {
  const auth = getAuthUser(request);
  if (!auth.ok) return auth;

  if (!allowedRoles.includes(auth.user.role)) {
    return {
      ok: false,
      response: NextResponse.json({ message: "Forbidden" }, { status: 403 }),
    };
  }

  return auth;
}

export function tryGetAuthUser(request: NextRequest): AuthJwtPayload | null {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthJwtPayload;
    if (!decoded.userId || !decoded.role) return null;
    return decoded;
  } catch {
    return null;
  }
}
