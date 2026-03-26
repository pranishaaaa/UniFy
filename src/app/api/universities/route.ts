import { createUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";
import { NextRequest, NextResponse } from "next/server";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";

export async function GET() {
  const universities = await UniversityRepository.get();
  return NextResponse.json(universities);
}

export const POST = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, _context, auth) => {
    try {
      const body = await request.json();
      const parsedData = createUniversitySchema.parse(body);

      const userId =
        auth.role === Role.University ? auth.userId : parsedData.userId;
      if (!userId) {
        return NextResponse.json(
          { message: "userId is required" },
          { status: 400 },
        );
      }

      const university = await UniversityRepository.create({
        userId,
        name: parsedData.name,
        description: parsedData.description,
        location: parsedData.location,
        photos: parsedData.photos,
        isApproved:
          auth.role === Role.Admin ? (parsedData.isApproved ?? false) : false,
      });

      return NextResponse.json(university, { status: 201 });
    } catch (error) {
      if (error instanceof Error) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }

      return NextResponse.json(
        { message: "Something went wrong" },
        { status: 500 },
      );
    }
  },
);
