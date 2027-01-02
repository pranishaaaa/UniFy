import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { Role } from "@/generated/prisma/enums";
import { getRequiredEnv } from "@/lib/env";

const AUTH_COOKIE_NAME = "auth-token";

type Rule = {
  prefix: string;
  methods?: string[];
  roles: Role[];
};

const rules: Rule[] = [
  { prefix: "/dashboard/admin", roles: [Role.Admin] },
  { prefix: "/dashboard/university", roles: [Role.University, Role.Admin] },

  {
    prefix: "/api/universities",
    methods: ["PUT", "DELETE"],
    roles: [Role.University, Role.Admin],
  },
  {
    prefix: "/api/courses",
    methods: ["POST", "PUT", "DELETE"],
    roles: [Role.University, Role.Admin],
  },
  {
    prefix: "/api/modules",
    methods: ["POST", "PUT", "DELETE"],
    roles: [Role.University, Role.Admin],
  },
  {
    prefix: "/api/users",
    methods: ["PUT", "DELETE"],
    roles: [Role.Admin],
  },
  {
    prefix: "/api/favorites",
    methods: ["GET", "POST", "DELETE"],
    roles: [Role.Student, Role.Admin],
  },
  {
    prefix: "/api/recommendations",
    methods: ["POST"],
    roles: [Role.Student, Role.Admin],
  },
  {
    prefix: "/api/student-preferences",
    methods: ["GET", "PUT"],
    roles: [Role.Student],
  },
  {
    prefix: "/api/search-history",
    methods: ["GET", "POST", "DELETE"],
    roles: [Role.Student],
  },
  {
    prefix: "/api/reviews",
    methods: ["POST", "PUT", "DELETE"],
    roles: [Role.Student, Role.Admin],
  },
  {
    prefix: "/api/chat",
    methods: ["GET", "POST"],
    roles: [Role.Student, Role.University, Role.Admin],
  },
  {
    prefix: "/api/notifications",
    methods: ["GET", "PATCH", "DELETE"],
    roles: [Role.Student, Role.University, Role.Admin],
  },
];

function getJwtSecret(): Uint8Array {
  return new TextEncoder().encode(getRequiredEnv("JWT_SECRET"));
}

async function getRoleFromToken(token: string): Promise<Role | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const role = payload.role;
    if (
      role === Role.Student ||
      role === Role.University ||
      role === Role.Admin
    ) {
      return role;
    }
    return null;
  } catch {
    return null;
  }
}

function findRule(pathname: string, method: string): Rule | undefined {
  return rules.find((rule) => {
    if (!pathname.startsWith(rule.prefix)) return false;
    if (!rule.methods) return true;
    return rule.methods.includes(method.toUpperCase());
  });
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow auth endpoints and public routes
  if (
    pathname.startsWith("/api/auth/login") ||
    pathname.startsWith("/api/auth/register") ||
    pathname.startsWith("/api/auth/logout")
  ) {
    return NextResponse.next();
  }

  const rule = findRule(pathname, request.method);
  if (!rule) return NextResponse.next();

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = await getRoleFromToken(token);
  if (!role) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (!rule.roles.includes(role)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
