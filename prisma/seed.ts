import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { readFile } from "node:fs/promises";
import * as path from "node:path";
import "dotenv/config";

/**
 * Replaces the whole database with the files in prisma/data. Those come from
 * unify-recommendation (catalog_pipeline and the simulated student activity).
 */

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
  isDemo: boolean;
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
  field: string | null;
  totalCredits: number | null;
  code: string;
  degreeType: "Bachelor" | "Master" | "PhD";
  durationMonths: number | null;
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

type SeedFavorite = {
  id: string;
  studentId: string;
  universityId: string;
  note: string | null;
  createdAt: string;
};

type SeedSearch = {
  id: string;
  studentId: string;
  query: string | null;
  mode: "Keyword" | "Semantic";
  country: string | null;
  degreeType: "Bachelor" | "Master" | "PhD" | null;
  field: string | null;
  resultCount: number | null;
  createdAt: string;
};

/** SEED_DATA_DIR points at another set of files, such as a small one for CI. */
const dataDir = path.resolve(
  process.cwd(),
  process.env.SEED_DATA_DIR?.trim() || "prisma/data",
);

const SEED_TIMEOUT_MS = 15 * 60 * 1000;

/** Seeding deletes every row, so it must never reach a database in real use. */
async function assertSafeToReset() {
  if (process.env.SEED_ALLOW_RESET === "true") return;

  const override =
    "Set SEED_ALLOW_RESET=true if you really want to delete everything in it.";

  if (process.env.NODE_ENV === "production") {
    throw new Error(`Refusing to seed: NODE_ENV is production. ${override}`);
  }

  const realUsers = await prisma.user.count({ where: { isDemo: false } });
  if (realUsers > 0) {
    throw new Error(
      `Refusing to seed: the database has ${realUsers} account(s) that are not demo accounts. ${override}`,
    );
  }
}

async function readSeedJson<T>(name: string): Promise<T> {
  const filePath = path.join(dataDir, name);
  const file = await readFile(filePath, "utf8");
  return JSON.parse(file) as T;
}

async function createManyInChunks<T>(
  label: string,
  rows: T[],
  createMany: (data: T[]) => Promise<{ count: number }>,
  // Postgres takes at most 65,535 values per statement. The widest table has
  // about 20 columns, so this leaves plenty of room.
  chunkSize = 2000,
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
    await assertSafeToReset();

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
    const favorites = await readSeedJson<SeedFavorite[]>("favorites.json");
    const searches = await readSeedJson<SeedSearch[]>("search_history.json");

    // All or nothing: a bad file must not leave an empty database behind.
    await prisma.$transaction(
      async (tx) => {
        // Every other table hangs off Users, so this empties them all. Deleting
        // row by row takes many minutes on a database with a full catalog.
        await tx.$executeRaw`TRUNCATE TABLE "Users" CASCADE`;

        await createManyInChunks("users", users, (data) =>
          tx.user.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("student_profiles", studentProfiles, (data) =>
          tx.studentProfile.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks(
          "student_preferences",
          studentPreferences,
          (data) =>
            tx.studentPreference.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("universities", universities, (data) =>
          tx.university.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("courses", courses, (data) =>
          tx.course.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("modules", modules, (data) =>
          tx.module.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("scholarships", scholarships, (data) =>
          tx.scholarship.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("applications", applications, (data) =>
          tx.application.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("reviews", reviews, (data) =>
          tx.review.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("favorites", favorites, (data) =>
          tx.favorite.createMany({ data, skipDuplicates: true }),
        );

        await createManyInChunks("search_history", searches, (data) =>
          tx.searchHistory.createMany({ data, skipDuplicates: true }),
        );
      },
      { timeout: SEED_TIMEOUT_MS },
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
