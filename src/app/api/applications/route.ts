import { ApplicationRepository } from "@/repositories/application.repository";
import { NextRequest, NextResponse } from "next/server";
import { createApplicationSchema } from "@/lib/validators/application.validator";
import { ZodError } from "zod";
import { withRoles } from "@/lib/auth/with-roles";
import { Role } from "@/generated/prisma/enums";
import { CourseRepository } from "@/repositories/course.repository";
import { tryGetAuthUser } from "@/lib/auth/rbac";
import UserRepository from "@/repositories/user.repository";

export const GET = withRoles(
  [Role.Student, Role.University, Role.Admin],
  async (_request: NextRequest, _context, auth) => {
    try {
      if (auth.role === Role.Admin) {
        const applications = await ApplicationRepository.getAllActive();
        return NextResponse.json(applications, { status: 200 });
      }

      if (auth.role === Role.University) {
        const applications = await ApplicationRepository.getByUniversityUserId(
          auth.userId,
        );
        return NextResponse.json(applications, { status: 200 });
      }

      const applications = await ApplicationRepository.getByStudentId(
        auth.userId,
      );
      return NextResponse.json(applications, { status: 200 });
    } catch (error) {
      console.error("Error fetching applications:", error);
      return NextResponse.json(
        { error: "Failed to fetch applications" },
        { status: 500 },
      );
    }
  },
);

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const parsedData = createApplicationSchema.parse(data);

    const course = await CourseRepository.getById(parsedData.courseId);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const auth = tryGetAuthUser(request);

    let studentId: string | undefined;
    if (auth?.role === Role.Student) {
      studentId = auth.userId;
    } else if (auth?.role === Role.Admin) {
      studentId = parsedData.studentId;
    }

    const applyType = parsedData.applyType ?? "Normal";

    if (applyType === "Quick" && !studentId) {
      return NextResponse.json(
        { error: "Quick apply requires student login" },
        { status: 401 },
      );
    }

    if (studentId) {
      const existing = await ApplicationRepository.getByStudentAndCourse(
        studentId,
        parsedData.courseId,
      );
      if (existing) {
        return NextResponse.json(
          { error: "Application already exists for this course" },
          { status: 409 },
        );
      }
    }

    let profileDefaults: {
      fullName?: string;
      email?: string;
      phone?: string | null;
    } = {};

    if (studentId) {
      const studentUser = await UserRepository.getUserById(studentId);
      profileDefaults = {
        fullName: studentUser?.studentProfile
          ? `${studentUser.studentProfile.firstName} ${studentUser.studentProfile.lastName}`.trim()
          : undefined,
        email: studentUser?.email,
        phone: studentUser?.phone,
      };
    }

    const normalizedApplicant = {
      applicantFullName:
        parsedData.applicantFullName ?? profileDefaults.fullName,
      applicantEmail: parsedData.applicantEmail ?? profileDefaults.email,
      applicantPhone:
        parsedData.applicantPhone ?? profileDefaults.phone ?? undefined,
      applicantDateOfBirth: parsedData.applicantDateOfBirth,
      applicantNationality: parsedData.applicantNationality,
      applicantCurrentEducation: parsedData.applicantCurrentEducation,
      applicantGpa: parsedData.applicantGpa,
      applicantStatement: parsedData.applicantStatement,
      applicantDocuments: parsedData.applicantDocuments ?? [],
    };

    if (applyType === "Normal") {
      const requiredFields: Array<
        [string, string | Date | string[] | undefined]
      > = [
        ["applicantFullName", normalizedApplicant.applicantFullName],
        ["applicantEmail", normalizedApplicant.applicantEmail],
        ["applicantPhone", normalizedApplicant.applicantPhone],
        ["applicantDateOfBirth", normalizedApplicant.applicantDateOfBirth],
        ["applicantNationality", normalizedApplicant.applicantNationality],
        [
          "applicantCurrentEducation",
          normalizedApplicant.applicantCurrentEducation,
        ],
        ["applicantGpa", normalizedApplicant.applicantGpa],
        ["applicantStatement", normalizedApplicant.applicantStatement],
      ];

      const missing = requiredFields
        .filter(([, value]) => !value)
        .map(([name]) => name);

      if (missing.length > 0) {
        return NextResponse.json(
          {
            error: `Missing required fields for normal apply: ${missing.join(", ")}`,
          },
          { status: 400 },
        );
      }

      if (normalizedApplicant.applicantDocuments.length === 0) {
        return NextResponse.json(
          { error: "applicantDocuments is required for normal apply" },
          { status: 400 },
        );
      }
    }

    const application = await ApplicationRepository.create({
      ...parsedData,
      ...normalizedApplicant,
      studentId,
      applyType,
      status: parsedData.status ?? "Pending",
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 },
    );
  }
}
