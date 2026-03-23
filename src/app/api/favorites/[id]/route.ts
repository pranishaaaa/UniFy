import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { FavoriteRepository } from "@/repositories/favorite.repository";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const GET = withRoles(
  [Role.Student, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid favorite id" },
          { status: 400 },
        );
      }

      const favorite = await FavoriteRepository.getById(id);
      if (!favorite) {
        return NextResponse.json(
          { message: "Favorite not found" },
          { status: 404 },
        );
      }

      if (auth.role === Role.Student && favorite.studentId !== auth.userId) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      return NextResponse.json(favorite, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch favorite" },
        { status: 500 },
      );
    }
  },
);

export const DELETE = withRoles(
  [Role.Student, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid favorite id" },
          { status: 400 },
        );
      }

      const favorite = await FavoriteRepository.getById(id);
      if (!favorite) {
        return NextResponse.json(
          { message: "Favorite not found" },
          { status: 404 },
        );
      }

      if (auth.role === Role.Student && favorite.studentId !== auth.userId) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const deleted = await FavoriteRepository.remove(id);
      return NextResponse.json(deleted, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to delete favorite" },
        { status: 500 },
      );
    }
  },
);
