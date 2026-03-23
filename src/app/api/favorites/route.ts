import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { createFavoriteSchema } from "@/lib/validators/favorite.validator";
import { FavoriteRepository } from "@/repositories/favorite.repository";
import { UniversityRepository } from "@/repositories/university.repository";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export const GET = withRoles(
  [Role.Student, Role.Admin],
  async (_request: NextRequest, _context, auth) => {
    try {
      if (auth.role === Role.Admin) {
        const favorites = await FavoriteRepository.getAll();
        return NextResponse.json(favorites, { status: 200 });
      }

      const favorites = await FavoriteRepository.getByStudentId(auth.userId);
      return NextResponse.json(favorites, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch favorites" },
        { status: 500 },
      );
    }
  },
);

export const POST = withRoles(
  [Role.Student],
  async (request: NextRequest, _context, auth) => {
    try {
      const body = await request.json();
      const parsed = createFavoriteSchema.parse(body);

      const university = await UniversityRepository.getById(
        parsed.universityId,
      );
      if (!university) {
        return NextResponse.json(
          { message: "University not found" },
          { status: 404 },
        );
      }

      const existing = await FavoriteRepository.getByStudentAndUniversity(
        auth.userId,
        parsed.universityId,
      );

      if (existing) {
        return NextResponse.json(
          { message: "University is already in favorites" },
          { status: 409 },
        );
      }

      const created = await FavoriteRepository.create({
        studentId: auth.userId,
        universityId: parsed.universityId,
        note: parsed.note,
      });

      return NextResponse.json(created, { status: 201 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to create favorite" },
        { status: 500 },
      );
    }
  },
);
