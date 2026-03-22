import { Role } from "@/generated/prisma/enums";
import { enforceOwnerOrAdmin } from "@/lib/auth/ownership";
import { withRoles } from "@/lib/auth/with-roles";
import { updateUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* ---------------- GET ---------------- */
export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid university id" },
        { status: 400 },
      );
    }

    const university = await UniversityRepository.getById(id);

    if (!university) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(university);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}

export const PUT = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, context, auth) => {
    const { id } = await context.params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid university id" },
        { status: 400 },
      );
    }

    const existing = await UniversityRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    const ownershipError = enforceOwnerOrAdmin(
      auth.role,
      auth.userId,
      existing.userId,
    );
    if (ownershipError) return ownershipError;

    const body = await request.json();
    const parsed = updateUniversitySchema.parse(body);

    const updated = await UniversityRepository.update(id, {
      name: parsed.name,
      description: parsed.description,
      location: parsed.location,
      photos: parsed.photos,
      isApproved: parsed.isApproved,
    });

    return NextResponse.json(updated);
  },
);

export const DELETE = withRoles(
  [Role.University, Role.Admin],
  async (_request: NextRequest, context, auth) => {
    const { id } = await context.params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid university id" },
        { status: 400 },
      );
    }

    const existing = await UniversityRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    const ownershipError = enforceOwnerOrAdmin(
      auth.role,
      auth.userId,
      existing.userId,
    );
    if (ownershipError) return ownershipError;

    const deleted = await UniversityRepository.remove(id);
    return NextResponse.json(deleted);
  },
);
