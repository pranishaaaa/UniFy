import { Role } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { createReviewSchema } from "@/lib/validators/review.validator";
import { ReviewRepository } from "@/repositories/review.repository";
import { UniversityRepository } from "@/repositories/university.repository";
import { NotificationRepository } from "@/repositories/notification.repository";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export const GET = withRoles(
  [Role.Student, Role.Admin],
  async (_request: NextRequest, _context, auth) => {
    try {
      if (auth.role === Role.Admin) {
        const reviews = await ReviewRepository.getAll();
        return NextResponse.json(reviews, { status: 200 });
      }

      const reviews = await ReviewRepository.getByStudentId(auth.userId);
      return NextResponse.json(reviews, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch reviews" },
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
      const parsed = createReviewSchema.parse(body);

      const university = await UniversityRepository.getById(
        parsed.universityId,
      );
      if (!university) {
        return NextResponse.json(
          { message: "University not found" },
          { status: 404 },
        );
      }

      const existing = await ReviewRepository.getByStudentAndUniversity(
        auth.userId,
        parsed.universityId,
      );

      if (existing) {
        return NextResponse.json(
          { message: "You have already reviewed this university" },
          { status: 409 },
        );
      }

      const created = await ReviewRepository.create({
        studentId: auth.userId,
        universityId: parsed.universityId,
        rating: parsed.rating,
        comment: parsed.comment,
      });

      // Create notification for university
      try {
        await NotificationRepository.create({
          userId: university.userId,
          type: "review_posted",
          title: "New Review Posted",
          message: `A student posted a ${parsed.rating}-star review of your university`,
          actionUrl: `/api/universities/${parsed.universityId}/reviews`,
        });
      } catch (notifError) {
        console.error("Failed to create notification:", notifError);
        // Don't fail the request if notification creation fails
      }

      return NextResponse.json(created, { status: 201 });
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      console.error(error);
      return NextResponse.json(
        { message: "Failed to create review" },
        { status: 500 },
      );
    }
  },
);
