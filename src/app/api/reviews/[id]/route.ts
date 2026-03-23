import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { updateReviewSchema } from "@/lib/validators/review.validator";
import { ReviewRepository } from "@/repositories/review.repository";
import { NextRequest, NextResponse } from "next/server";
import { z, ZodError } from "zod";

export const GET = withRoles(
  [Role.Student, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid review id" },
          { status: 400 },
        );
      }

      const review = await ReviewRepository.getById(id);
      if (!review) {
        return NextResponse.json(
          { message: "Review not found" },
          { status: 404 },
        );
      }

      if (auth.role === Role.Student && review.studentId !== auth.userId) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      return NextResponse.json(review, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch review" },
        { status: 500 },
      );
    }
  },
);

export const PUT = withRoles(
  [Role.Student, Role.Admin],
  async (request: NextRequest, context, auth) => {
    try {
      const { id } = await context.params;

      if (!z.uuid().safeParse(id).success) {
        return NextResponse.json(
          { message: "Invalid review id" },
          { status: 400 },
        );
      }

      const existing = await ReviewRepository.getById(id);
      if (!existing) {
        return NextResponse.json(
          { message: "Review not found" },
          { status: 404 },
        );
      }

      if (auth.role === Role.Student && existing.studentId !== auth.userId) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const body = await request.json();
      const parsed = updateReviewSchema.parse(body);

      if (parsed.rating === undefined && parsed.comment === undefined) {
        return NextResponse.json(
          { message: "At least one field must be provided for update" },
          { status: 400 },
        );
      }

      const updated = await ReviewRepository.update(id, parsed);
      return NextResponse.json(updated, { status: 200 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to update review" },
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
          { message: "Invalid review id" },
          { status: 400 },
        );
      }

      const existing = await ReviewRepository.getById(id);
      if (!existing) {
        return NextResponse.json(
          { message: "Review not found" },
          { status: 404 },
        );
      }

      if (auth.role === Role.Student && existing.studentId !== auth.userId) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }

      const deleted = await ReviewRepository.remove(id);
      return NextResponse.json(deleted, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to delete review" },
        { status: 500 },
      );
    }
  },
);
