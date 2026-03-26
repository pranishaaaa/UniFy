import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { readFile } from "node:fs/promises";
import * as path from "node:path";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

type SeedUser = {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  avatar: string | null;
  role: "Student" | "University" | "Admin";
  isActive: boolean;
};

type SeedStudentProfile = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  bio: string;
  dateOfBirth: string;
};

type SeedStudentPreference = {
  id: string;
  studentId: string;
  preferredCountry: string | null;
  preferredField: string | null;
  preferredDegreeType: "Bachelor" | "Master" | "PhD" | null;
  preferredDuration: number | null;
  budgetMin: number | null;
  budgetMax: number | null;
};

type SeedUniversity = {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  location: string;
  photos: string[];
  isApproved: boolean;
};

type SeedCourse = {
  id: string;
  universityId: string;
  title: string;
  totalCredits: number;
  code: string;
  degreeType: "Bachelor" | "Master" | "PhD";
  durationMonths: number;
  tuitionMin: number | null;
  tuitionMax: number | null;
  currency: string | null;
};

type SeedModule = {
  id: string;
  courseId: string;
  title: string;
  code: string;
  description: string | null;
  credits: number;
  semester: number;
};

type SeedScholarship = {
  id: string;
  courseId: string;
  title: string;
  description: string;
  eligibility: string;
  amount: number;
};

type SeedApplication = {
  id: string;
  studentId: string;
  courseId: string;
  applyType: "Normal" | "Quick";
  applicantFullName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantDateOfBirth: string;
  applicantNationality: string;
  applicantCurrentEducation: string;
  applicantGpa: string;
  applicantStatement: string;
  applicantDocuments: string[];
  status: "Pending" | "Accepted" | "Rejected" | "Expired";
  cooldownUntil: string | null;
};

type SeedReview = {
  id: string;
  studentId: string;
  universityId: string;
  rating: number;
  comment: string;
};

const dataDir = path.resolve(process.cwd(), "prisma/data");

async function readSeedJson<T>(name: string): Promise<T> {
  const filePath = path.join(dataDir, name);
  const file = await readFile(filePath, "utf8");
  return JSON.parse(file) as T;
}

async function createManyInChunks<T>(
  label: string,
  rows: T[],
  createMany: (data: T[]) => Promise<{ count: number }>,
  chunkSize = 1000,
) {
  if (rows.length === 0) {
    console.log(`${label}: no rows`);
    return;
  }

  let inserted = 0;
  for (let index = 0; index < rows.length; index += chunkSize) {
    const chunk = rows.slice(index, index + chunkSize);
    const result = await createMany(chunk);
    inserted += result.count;
  }

  console.log(`${label}: inserted ${inserted}/${rows.length}`);
}

export async function main() {
  console.log("Starting database seed...");

  try {
    const users = await readSeedJson<SeedUser[]>("users.json");
    const studentProfiles = await readSeedJson<SeedStudentProfile[]>(
      "student_profiles.json",
    );
    const studentPreferences = await readSeedJson<SeedStudentPreference[]>(
      "student_preferences.json",
    );
    const universities =
      await readSeedJson<SeedUniversity[]>("universities.json");
    const courses = await readSeedJson<SeedCourse[]>("courses.json");
    const modules = await readSeedJson<SeedModule[]>("modules.json");
    const scholarships =
      await readSeedJson<SeedScholarship[]>("scholarships.json");
    const applications =
      await readSeedJson<SeedApplication[]>("applications.json");
    const reviews = await readSeedJson<SeedReview[]>("reviews.json");

    await prisma.notification.deleteMany();
    await prisma.chatMessage.deleteMany();
    await prisma.chat.deleteMany();
    await prisma.favorite.deleteMany();
    await prisma.review.deleteMany();
    await prisma.application.deleteMany();
    await prisma.scholarship.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.studentPreference.deleteMany();
    await prisma.studentProfile.deleteMany();
    await prisma.university.deleteMany();
    await prisma.user.deleteMany();

    await createManyInChunks("users", users, (data) =>
      prisma.user.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks("student_profiles", studentProfiles, (data) =>
      prisma.studentProfile.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks(
      "student_preferences",
      studentPreferences,
      (data) =>
        prisma.studentPreference.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks("universities", universities, (data) =>
      prisma.university.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks("courses", courses, (data) =>
      prisma.course.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks("modules", modules, (data) =>
      prisma.module.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks("scholarships", scholarships, (data) =>
      prisma.scholarship.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks("applications", applications, (data) =>
      prisma.application.createMany({ data, skipDuplicates: true }),
    );

    await createManyInChunks("reviews", reviews, (data) =>
      prisma.review.createMany({ data, skipDuplicates: true }),
    );

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
