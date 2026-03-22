import { Role } from "@/generated/prisma/enums";

export const AUTH_COOKIE_NAME = "auth-token";

export type AuthJwtPayload = {
  userId: string;
  email: string;
  role: Role;
  iat?: number;
  exp?: number;
};
