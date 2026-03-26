import prisma from "@/lib/prisma";
import { UpsertStudentPreferenceDto } from "@/lib/validators/student-preference.validator";
import { Prisma, StudentPreference } from "@/generated/prisma/client";

async function getLatestByStudentId(
  studentId: string,
): Promise<StudentPreference | null> {
  return prisma.studentPreference.findFirst({
    where: { studentId },
    orderBy: { updatedAt: "desc" },
  });
}

async function upsertLatestByStudentId(
  studentId: string,
  data: UpsertStudentPreferenceDto,
): Promise<StudentPreference> {
  const latest = await getLatestByStudentId(studentId);

  const normalizedData: Prisma.StudentPreferenceUncheckedCreateInput = {
    studentId,
    preferredCountry: data.preferredCountry,
    preferredField: data.preferredField,
    preferredDegreeType: data.preferredDegreeType,
    preferredDuration: data.preferredDuration,
    budgetMin:
      data.budgetMin !== undefined
        ? new Prisma.Decimal(data.budgetMin)
        : undefined,
    budgetMax:
      data.budgetMax !== undefined
        ? new Prisma.Decimal(data.budgetMax)
        : undefined,
  };

  if (!latest) {
    return prisma.studentPreference.create({
      data: normalizedData,
    });
  }

  return prisma.studentPreference.update({
    where: { id: latest.id },
    data: normalizedData,
  });
}

export const StudentPreferenceRepository = {
  getLatestByStudentId,
  upsertLatestByStudentId,
};
